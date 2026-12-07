import { Category, Character, Story, InfoDetail, NPCList, LinkDestination } from '../types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-dark-romance', name: 'Dark Romance', description: 'Tình ái u tối, ám ảnh và chiếm hữu tàn khốc' },
  { id: 'cat-open-world', name: 'Open World', description: 'Thế giới mở vô tận, tự do khám phá và sinh tồn' },
  { id: 'cat-school-youth', name: 'Thanh Xuân Vườn Trường', description: 'Góc khuất học đường, những bí mật tuổi trẻ' },
  { id: 'cat-healing', name: 'Chữa Lành/Nhẹ Nhàng', description: 'Xoa dịu linh hồn tổn thương, ấm áp ma mị' },
  { id: 'cat-comedy', name: 'Hài Hước', description: 'Những tình huống dở khóc dở cười, dí dỏm' },
  { id: 'cat-isekai', name: 'Xuyên Không/Trùng Sinh', description: 'Tái sinh sang một kiếp sống khác, nghịch thiên' },
  { id: 'cat-apocalypse', name: 'Tận Thế/ Hậu Tận Thế', description: 'Tàn tích loài người, cuộc chiến sinh tồn khắc nghiệt' },
  { id: 'cat-dystopia', name: 'Phản Địa Đàng', description: 'Xã hội kiểm soát, ngục tù công nghệ và ảo ảnh' },
  { id: 'cat-corrupted-gentleman', name: 'Văn Nhã Bại Hoại', description: 'Vẻ ngoài lịch thiệp tao nhã, nội tâm điên cuồng vặn vẹo' },
  { id: 'cat-insects', name: 'Côn Trùng/ Ngụy Côn Trùng', description: 'Ký sinh, biến dị, bầy đàn và nỗi sợ thể xác' },
  { id: 'cat-confinement-bdsm', name: 'Giam Cầm/ BDSM', description: 'Xiềng xích, phục tùng, thống trị và ranh giới đau đớn' },
  { id: 'cat-taboo-morality', name: 'Vượt Chuẩn Mực Đạo Đức', description: 'Cấm kỵ tuyệt đối, phá vỡ mọi lằn ranh luân lý' }
];

// Empty list of characters - ready to be created and synced from Admin Panel & Cloud DB
export const INITIAL_CHARACTERS: Character[] = [];

export const INITIAL_STORIES: Story[] = [];

export const INITIAL_INFOS: InfoDetail[] = [];

export const INITIAL_NPCS: NPCList[] = [];

export const INITIAL_LINKS: LinkDestination[] = [];
