export interface Category {
  id: string;
  name: string;
  description?: string;
  icon?: string;
}

export interface Character {
  id: string;
  category_id: string;
  name: string;
  image_url: string;
  slogan: string;
  tag: string;
}

export interface Story {
  id: string;
  character_id: string;
  story_content: string;
}

export interface InfoDetail {
  id: string;
  character_id: string;
  info_details: {
    age?: string;
    gender?: string;
    role?: string;
    personality?: string;
    danger_level?: 'Thấp' | 'Trung Bình' | 'Nguy Hiểm' | 'Tuyệt Mật' | 'Tử Địa';
    fetish_tags?: string[];
    roleplay_greeting?: string;
  };
}

export interface NPCItem {
  id: string;
  name: string;
  relation: string;
  avatar?: string;
  brief: string;
}

export interface NPCList {
  id: string;
  character_id: string;
  npc_list_data: NPCItem[];
}

export interface LinkDestination {
  id: string;
  character_id: string;
  destination_url: string;
}

export interface CharacterFullAggregate {
  character: Character;
  category: Category;
  story?: Story;
  info?: InfoDetail;
  npcs?: NPCList;
  link?: LinkDestination;
}
