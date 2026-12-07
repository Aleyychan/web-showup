-- ==============================================================================
-- BELONG TO HER _ LSD PARADISE - DATABASE SCHEMA (SUPABASE / POSTGRESQL)
-- Relational tables linked by character_id
-- ==============================================================================

-- 1. BẢNG CATEGORIES_DB
CREATE TABLE IF NOT EXISTS "Categories_DB" (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. BẢNG CHARACTERS_DB (Bảng chính nhân vật)
CREATE TABLE IF NOT EXISTS "Characters_DB" (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL REFERENCES "Categories_DB"(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    image_url TEXT NOT NULL,
    slogan TEXT NOT NULL,
    tag TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index cho category_id để query danh sách nhân vật theo thể loại cực nhanh
CREATE INDEX IF NOT EXISTS idx_characters_category ON "Characters_DB"(category_id);

-- 3. BẢNG STORIES_DB (Cốt truyện liên kết 1-1 qua character_id)
CREATE TABLE IF NOT EXISTS "Stories_DB" (
    id TEXT PRIMARY KEY,
    character_id TEXT NOT NULL UNIQUE REFERENCES "Characters_DB"(id) ON DELETE CASCADE,
    story_content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_stories_character_id ON "Stories_DB"(character_id);

-- 4. BẢNG INFOS_DB (Chỉ số và profile liên kết 1-1 qua character_id)
CREATE TABLE IF NOT EXISTS "Infos_DB" (
    id TEXT PRIMARY KEY,
    character_id TEXT NOT NULL UNIQUE REFERENCES "Characters_DB"(id) ON DELETE CASCADE,
    info_details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_infos_character_id ON "Infos_DB"(character_id);

-- 5. BẢNG NPCS_DB (Danh sách NPC liên quan qua character_id)
CREATE TABLE IF NOT EXISTS "NPCs_DB" (
    id TEXT PRIMARY KEY,
    character_id TEXT NOT NULL UNIQUE REFERENCES "Characters_DB"(id) ON DELETE CASCADE,
    npc_list_data JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_npcs_character_id ON "NPCs_DB"(character_id);

-- 6. BẢNG LINKS_DB (Đường link đích liên kết qua character_id)
CREATE TABLE IF NOT EXISTS "Links_DB" (
    id TEXT PRIMARY KEY,
    character_id TEXT NOT NULL UNIQUE REFERENCES "Characters_DB"(id) ON DELETE CASCADE,
    destination_url TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_links_character_id ON "Links_DB"(character_id);

-- ==============================================================================
-- BẢO MẬT ROW LEVEL SECURITY (RLS)
-- Public UI: Được phép SELECT (đọc) tự do
-- Admin UI: Chỉ Authenticated Users (hoặc Admin) mới được INSERT / UPDATE / DELETE
-- ==============================================================================

ALTER TABLE "Categories_DB" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Characters_DB" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Stories_DB" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Infos_DB" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "NPCs_DB" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Links_DB" ENABLE ROW LEVEL SECURITY;

-- Cho phép khách (Anon) đọc toàn bộ danh mục và nhân vật
CREATE POLICY "Public Read Categories" ON "Categories_DB" FOR SELECT USING (true);
CREATE POLICY "Public Read Characters" ON "Characters_DB" FOR SELECT USING (true);
CREATE POLICY "Public Read Stories" ON "Stories_DB" FOR SELECT USING (true);
CREATE POLICY "Public Read Infos" ON "Infos_DB" FOR SELECT USING (true);
CREATE POLICY "Public Read NPCs" ON "NPCs_DB" FOR SELECT USING (true);
CREATE POLICY "Public Read Links" ON "Links_DB" FOR SELECT USING (true);

-- Chỉ Admin đăng nhập mới được thêm/sửa/xóa
CREATE POLICY "Admin All Categories" ON "Categories_DB" FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin All Characters" ON "Characters_DB" FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin All Stories" ON "Stories_DB" FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin All Infos" ON "Infos_DB" FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin All NPCs" ON "NPCs_DB" FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin All Links" ON "Links_DB" FOR ALL TO authenticated USING (true);
