import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import {
  Category,
  Character,
  Story,
  InfoDetail,
  NPCList,
  LinkDestination,
  CharacterFullAggregate,
} from '../types';
import {
  auth,
  db,
  OperationType,
  handleFirestoreError,
  isAuthorizedAdminEmail,
} from '../firebase';

/**
 * DATABASE SERVICE LAYER (Firebase Cloud Firestore Relational Sync)
 * Lưu trữ bền vững đa thiết bị trên Firestore và Fetch / Join liên kết qua `character_id`
 */

const COLLECTIONS = {
  ADMINS: 'admins',
  CATEGORIES: 'Categories_DB',
  CHARACTERS: 'Characters_DB',
  STORIES: 'Stories_DB',
  INFOS: 'Infos_DB',
  NPCS: 'NPCs_DB',
  LINKS: 'Links_DB',
} as const;

const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const VALID_DANGER_LEVELS = new Set([
  'Thấp',
  'Trung Bình',
  'Nguy Hiểm',
  'Tuyệt Mật',
  'Tử Địa',
]);

export interface CreateCharacterPayload {
  category_id: string;
  name: string;
  image_url: string;
  slogan: string;
  tag: string;
  story_content: string;
  info_details: InfoDetail['info_details'];
  npc_list_data: NPCList['npc_list_data'];
  destination_url: string;
}

export interface JoinQueryStats {
  queryTimeMs: number;
  tablesQueried: string[];
  foreignKey: string;
  recordsFound: {
    character: boolean;
    story: boolean;
    info: boolean;
    npcs: boolean;
    link: boolean;
  };
}

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  if (cleaned.length > 0 && ID_PATTERN.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}_${Date.now()}`;
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'https://c.ai/';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed.slice(0, 2048);
  }
  return `https://${trimmed}`.slice(0, 2048);
}

export class RelationalDatabaseService {
  /**
   * Kiểm tra tài khoản Google hiện tại có quyền Admin hay không
   */
  static async checkIsCurrentUserAdmin(): Promise<boolean> {
    const user = auth.currentUser;
    if (!user || !user.emailVerified) return false;
    if (isAuthorizedAdminEmail(user.email)) return true;

    try {
      const adminSnap = await getDoc(doc(db, COLLECTIONS.ADMINS, user.uid));
      return adminSnap.exists();
    } catch {
      return false;
    }
  }

  /**
   * Lắng nghe trực tiếp (real-time onSnapshot) toàn bộ 5 bảng nhân vật công khai từ Firestore
   * Người xem không cần đăng nhập Google vẫn xem được dữ liệu đồng bộ tức thì
   */
  static subscribePublicData(handlers: {
    onCharacters: (items: Character[]) => void;
    onStories: (items: Story[]) => void;
    onInfos: (items: InfoDetail[]) => void;
    onNpcs: (items: NPCList[]) => void;
    onLinks: (items: LinkDestination[]) => void;
    onError?: (err: Error) => void;
  }): Unsubscribe {
    const unsubscribes: Unsubscribe[] = [];

    const reportError = (error: unknown, path: string) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (handlers.onError && wrapped instanceof Error) {
          handlers.onError(wrapped);
        }
      }
    };

    unsubscribes.push(
      onSnapshot(
        collection(db, COLLECTIONS.CHARACTERS),
        (snapshot) => {
          const rows = snapshot.docs
            .map((d) => {
              const data = d.data() as Character & { createdAt?: { toMillis?: () => number } };
              return {
                id: data.id || d.id,
                category_id: data.category_id,
                name: data.name,
                image_url: data.image_url,
                slogan: data.slogan,
                tag: data.tag,
                _createdMs: data.createdAt?.toMillis ? data.createdAt.toMillis() : 0,
              };
            })
            .sort((a, b) => b._createdMs - a._createdMs)
            .map(({ _createdMs: _unused, ...char }) => char);
          handlers.onCharacters(rows);
        },
        (error) => reportError(error, COLLECTIONS.CHARACTERS)
      )
    );

    unsubscribes.push(
      onSnapshot(
        collection(db, COLLECTIONS.STORIES),
        (snapshot) => {
          const rows = snapshot.docs.map((d) => d.data() as Story);
          handlers.onStories(rows);
        },
        (error) => reportError(error, COLLECTIONS.STORIES)
      )
    );

    unsubscribes.push(
      onSnapshot(
        collection(db, COLLECTIONS.INFOS),
        (snapshot) => {
          const rows = snapshot.docs.map((d) => d.data() as InfoDetail);
          handlers.onInfos(rows);
        },
        (error) => reportError(error, COLLECTIONS.INFOS)
      )
    );

    unsubscribes.push(
      onSnapshot(
        collection(db, COLLECTIONS.NPCS),
        (snapshot) => {
          const rows = snapshot.docs.map((d) => d.data() as NPCList);
          handlers.onNpcs(rows);
        },
        (error) => reportError(error, COLLECTIONS.NPCS)
      )
    );

    unsubscribes.push(
      onSnapshot(
        collection(db, COLLECTIONS.LINKS),
        (snapshot) => {
          const rows = snapshot.docs.map((d) => d.data() as LinkDestination);
          handlers.onLinks(rows);
        },
        (error) => reportError(error, COLLECTIONS.LINKS)
      )
    );

    return () => {
      unsubscribes.forEach((u) => u());
    };
  }

  /**
   * Tạo cấu trúc liên kết chuẩn hóa đúng ràng buộc firebase-blueprint.json cho cả 5 bảng
   */
  static buildRelationalPayload(payload: CreateCharacterPayload): {
    character: Character;
    story: Story;
    info: InfoDetail;
    npcs: NPCList;
    link: LinkDestination;
  } {
    const characterId = sanitizeId(
      `char_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      'char'
    );

    const safeImageUrl = payload.image_url.trim();
    if (safeImageUrl.length > 400000) {
      throw new Error(
        'Ảnh nhân vật quá lớn cho Firestore. Vui lòng chọn ảnh nhỏ hơn hoặc dán link ảnh URL.'
      );
    }

    const character: Character = {
      id: characterId,
      category_id: sanitizeId(payload.category_id, 'cat'),
      name: payload.name.trim().slice(0, 160),
      image_url: safeImageUrl,
      slogan: payload.slogan.trim().slice(0, 600),
      tag: payload.tag.trim().slice(0, 400),
    };

    const story: Story = {
      id: `story_${characterId}`,
      character_id: characterId,
      story_content: (payload.story_content.trim() || `Cốt truyện của ${character.name}.`).slice(
        0,
        20000
      ),
    };

    const rawDetails = payload.info_details || {};
    const dangerLevel =
      rawDetails.danger_level && VALID_DANGER_LEVELS.has(rawDetails.danger_level)
        ? rawDetails.danger_level
        : 'Tử Địa';

    const sanitizedDetails: InfoDetail['info_details'] = {
      age: (rawDetails.age || '').trim().slice(0, 64),
      gender: (rawDetails.gender || '').trim().slice(0, 64),
      role: (rawDetails.role || '').trim().slice(0, 160),
      danger_level: dangerLevel,
      personality: (rawDetails.personality || '').trim().slice(0, 4000),
      roleplay_greeting: (rawDetails.roleplay_greeting || '').trim().slice(0, 4000),
      fetish_tags: (rawDetails.fetish_tags || [])
        .map((t) => t.trim().slice(0, 100))
        .filter(Boolean)
        .slice(0, 30),
    };

    const info: InfoDetail = {
      id: `info_${characterId}`,
      character_id: characterId,
      info_details: sanitizedDetails,
    };

    const sanitizedNpcs = (payload.npc_list_data || [])
      .filter((n) => n.name && n.name.trim().length > 0)
      .slice(0, 30)
      .map((n, index) => ({
        id: sanitizeId(n.id || `npc_${index}_${Date.now()}`, `npc_${index}`),
        name: n.name.trim().slice(0, 120),
        relation: (n.relation || '').trim().slice(0, 160),
        brief: (n.brief || '').trim().slice(0, 1000),
      }));

    const npcs: NPCList = {
      id: `npc_${characterId}`,
      character_id: characterId,
      npc_list_data: sanitizedNpcs,
    };

    const link: LinkDestination = {
      id: `link_${characterId}`,
      character_id: characterId,
      destination_url: normalizeUrl(payload.destination_url),
    };

    return {
      character,
      story,
      info,
      npcs,
      link,
    };
  }

  /**
   * Đẩy đồng bộ nguyên tử (Atomic WriteBatch) lên cả 5 collections Firestore
   */
  static async saveCharacterToFirestore(records: {
    character: Character;
    story: Story;
    info: InfoDetail;
    npcs: NPCList;
    link: LinkDestination;
  }): Promise<void> {
    const user = auth.currentUser;
    if (!user || !user.emailVerified) {
      throw new Error('Bạn cần đăng nhập tài khoản Google Quản trị viên trước khi lưu lên Firebase.');
    }

    const batch = writeBatch(db);
    const authorUid = user.uid;

    batch.set(doc(db, COLLECTIONS.CHARACTERS, records.character.id), {
      ...records.character,
      authorUid,
      createdAt: serverTimestamp(),
    });

    batch.set(doc(db, COLLECTIONS.STORIES, records.story.id), {
      ...records.story,
      authorUid,
    });

    batch.set(doc(db, COLLECTIONS.INFOS, records.info.id), {
      ...records.info,
      authorUid,
    });

    batch.set(doc(db, COLLECTIONS.NPCS, records.npcs.id), {
      ...records.npcs,
      authorUid,
    });

    batch.set(doc(db, COLLECTIONS.LINKS, records.link.id), {
      ...records.link,
      authorUid,
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${COLLECTIONS.CHARACTERS}/${records.character.id}`);
    }
  }

  /**
   * Xóa đồng bộ nguyên tử (Cascaded Atomic Delete) trên cả 5 collections Firestore
   */
  static async deleteCharacterFromFirestore(characterId: string): Promise<void> {
    const user = auth.currentUser;
    if (!user || !user.emailVerified) {
      throw new Error('Bạn cần đăng nhập tài khoản Google Quản trị viên để xóa nhân vật.');
    }

    const batch = writeBatch(db);
    batch.delete(doc(db, COLLECTIONS.CHARACTERS, characterId));
    batch.delete(doc(db, COLLECTIONS.STORIES, `story_${characterId}`));
    batch.delete(doc(db, COLLECTIONS.INFOS, `info_${characterId}`));
    batch.delete(doc(db, COLLECTIONS.NPCS, `npc_${characterId}`));
    batch.delete(doc(db, COLLECTIONS.LINKS, `link_${characterId}`));

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.CHARACTERS}/${characterId}`);
    }
  }

  /**
   * Fetch song song từ 5 collections Firestore và gộp (Relational Join) qua `character_id`
   */
  static async fetchAndJoinCharacter(
    characterId: string,
    categoriesList: Category[],
    allCharacters: Character[],
    allStories: Story[],
    allInfos: InfoDetail[],
    allNpcs: NPCList[],
    allLinks: LinkDestination[]
  ): Promise<{ data: CharacterFullAggregate; stats: JoinQueryStats }> {
    const startTime = performance.now();

    let character = allCharacters.find((c) => c.id === characterId);
    let story = allStories.find((s) => s.character_id === characterId);
    let info = allInfos.find((i) => i.character_id === characterId);
    let npc = allNpcs.find((n) => n.character_id === characterId);
    let link = allLinks.find((l) => l.character_id === characterId);

    // Parallel live fetch directly from Firestore 5 collections
    try {
      const [charSnap, storySnap, infoSnap, npcSnap, linkSnap] = await Promise.all([
        getDoc(doc(db, COLLECTIONS.CHARACTERS, characterId)),
        getDoc(doc(db, COLLECTIONS.STORIES, `story_${characterId}`)),
        getDoc(doc(db, COLLECTIONS.INFOS, `info_${characterId}`)),
        getDoc(doc(db, COLLECTIONS.NPCS, `npc_${characterId}`)),
        getDoc(doc(db, COLLECTIONS.LINKS, `link_${characterId}`)),
      ]);

      if (charSnap.exists()) {
        const d = charSnap.data() as Character;
        character = {
          id: d.id || charSnap.id,
          category_id: d.category_id,
          name: d.name,
          image_url: d.image_url,
          slogan: d.slogan,
          tag: d.tag,
        };
      }
      if (storySnap.exists()) story = storySnap.data() as Story;
      if (infoSnap.exists()) info = infoSnap.data() as InfoDetail;
      if (npcSnap.exists()) npc = npcSnap.data() as NPCList;
      if (linkSnap.exists()) link = linkSnap.data() as LinkDestination;
    } catch (error) {
      if (!character) {
        handleFirestoreError(error, OperationType.GET, `${COLLECTIONS.CHARACTERS}/${characterId}`);
      }
    }

    if (!character) {
      throw new Error(`Không tìm thấy nhân vật với id: ${characterId}`);
    }

    const category =
      categoriesList.find((cat) => cat.id === character.category_id) || categoriesList[0];

    const endTime = performance.now();

    const stats: JoinQueryStats = {
      queryTimeMs: Math.max(1, Math.round(endTime - startTime)),
      tablesQueried: [
        'Characters_DB (Firestore)',
        'Stories_DB (Khóa: character_id)',
        'Infos_DB (Khóa: character_id)',
        'NPCs_DB (Khóa: character_id)',
        'Links_DB (Khóa: character_id)',
      ],
      foreignKey: characterId,
      recordsFound: {
        character: Boolean(character),
        story: Boolean(story),
        info: Boolean(info),
        npcs: Boolean(npc),
        link: Boolean(link),
      },
    };

    const aggregate: CharacterFullAggregate = {
      character,
      category,
      story,
      info,
      npcs: npc,
      link,
    };

    return {
      data: aggregate,
      stats,
    };
  }
}
