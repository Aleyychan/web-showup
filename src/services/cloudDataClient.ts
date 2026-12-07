/**
 * ==============================================================================
 * BƯỚC 5: MÃ NGUỒN JAVASCRIPT / TYPESCRIPT FETCH & RELATIONAL JOIN DỮ LIỆU
 * Dành cho Public UI để kéo dữ liệu từ nhiều database con và gộp lại qua character_id
 * ==============================================================================
 */

import { Character, Category, Story, InfoDetail, NPCList, LinkDestination, CharacterFullAggregate } from '../types';

/**
 * ------------------------------------------------------------------------------
 * CÁCH 1: FETCH VÀ JOIN BẰNG FIREBASE FIRESTORE SDK (Javascript / Typescript)
 * ------------------------------------------------------------------------------
 * Sử dụng Promise.all để song song kéo (parallel fetch) từ 5 collections:
 * Characters_DB, Stories_DB, Infos_DB, NPCs_DB, Links_DB
 */
export async function fetchAndJoinFromFirestore(
  firestoreDb: any, // instance getFirestore(app)
  characterId: string,
  categoriesList: Category[]
): Promise<CharacterFullAggregate> {
  // Giả mã hàm Firestore chuẩn
  /*
  import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';

  // 1. Kéo bản ghi chính từ Characters_DB
  const charDocRef = doc(firestoreDb, 'Characters_DB', characterId);
  const charSnap = await getDoc(charDocRef);
  if (!charSnap.exists()) {
    throw new Error(`Không tìm thấy nhân vật với id: ${characterId}`);
  }
  const character = { id: charSnap.id, ...charSnap.data() } as Character;

  // 2. Kéo đồng thời từ 4 database con dựa trên khóa ngoại character_id
  const [storySnap, infoSnap, npcSnap, linkSnap] = await Promise.all([
    // Kéo từ Stories_DB
    getDocs(query(collection(firestoreDb, 'Stories_DB'), where('character_id', '==', characterId))),
    // Kéo từ Infos_DB
    getDocs(query(collection(firestoreDb, 'Infos_DB'), where('character_id', '==', characterId))),
    // Kéo từ NPCs_DB
    getDocs(query(collection(firestoreDb, 'NPCs_DB'), where('character_id', '==', characterId))),
    // Kéo từ Links_DB
    getDocs(query(collection(firestoreDb, 'Links_DB'), where('character_id', '==', characterId)))
  ]);

  const story = !storySnap.empty ? { id: storySnap.docs[0].id, ...storySnap.docs[0].data() } as Story : undefined;
  const info = !infoSnap.empty ? { id: infoSnap.docs[0].id, ...infoSnap.docs[0].data() } as InfoDetail : undefined;
  const npcs = !npcSnap.empty ? { id: npcSnap.docs[0].id, ...npcSnap.docs[0].data() } as NPCList : undefined;
  const link = !linkSnap.empty ? { id: linkSnap.docs[0].id, ...linkSnap.docs[0].data() } as LinkDestination : undefined;

  const category = categoriesList.find(c => c.id === character.category_id) || {
    id: character.category_id,
    name: 'Gothic Category'
  };

  // 3. Gộp thành 1 thực thể đầy đủ
  return {
    character,
    category,
    story,
    info,
    npcs,
    link
  };
  */

  // Fallback signature
  throw new Error('Cần truyền firestoreDb instance để thực thi production');
}

/**
 * ------------------------------------------------------------------------------
 * CÁCH 2: FETCH VÀ JOIN BẰNG SUPABASE CLIENT SDK (PostgreSQL Relational Join)
 * ------------------------------------------------------------------------------
 * Supabase hỗ trợ PostgREST cú pháp JOIN lồng nhau cực kỳ mạnh mẽ chỉ với 1 câu lệnh!
 */
export async function fetchAndJoinFromSupabase(
  supabaseClient: any, // instance createClient(url, key)
  characterId: string,
  categoriesList: Category[]
): Promise<CharacterFullAggregate> {
  /*
  const { data, error } = await supabaseClient
    .from('Characters_DB')
    .select(`
      *,
      category:Categories_DB(*),
      story:Stories_DB(*),
      info:Infos_DB(*),
      npcs:NPCs_DB(*),
      link:Links_DB(*)
    `)
    .eq('id', characterId)
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Không tìm thấy nhân vật');
  }

  return {
    character: {
      id: data.id,
      category_id: data.category_id,
      name: data.name,
      image_url: data.image_url,
      slogan: data.slogan,
      tag: data.tag
    },
    category: data.category || categoriesList.find(c => c.id === data.category_id),
    story: Array.isArray(data.story) ? data.story[0] : data.story,
    info: Array.isArray(data.info) ? data.info[0] : data.info,
    npcs: Array.isArray(data.npcs) ? data.npcs[0] : data.npcs,
    link: Array.isArray(data.link) ? data.link[0] : data.link
  };
  */

  throw new Error('Cần truyền supabaseClient instance để thực thi production');
}
