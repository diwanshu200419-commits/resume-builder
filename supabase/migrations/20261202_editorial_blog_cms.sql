-- Migration: 20261202_editorial_blog_cms.sql
-- Description: Phase 3 — Editorial Blog CMS schema, RLS policies, and blog-media storage bucket.
-- NOTE: Review carefully before applying to Supabase. Not executed automatically against production.

-- ============================================================================
-- 1. TABLE: blog_categories
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.blog_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  seo_title TEXT,
  seo_description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blog_categories_sort ON public.blog_categories (sort_order ASC, name ASC);

-- ============================================================================
-- 2. TABLE: blog_authors
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.blog_authors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  slug TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name TEXT NOT NULL,
  role_title TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  social_links JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blog_authors_profile ON public.blog_authors (profile_id) WHERE profile_id IS NOT NULL;

-- ============================================================================
-- 3. TABLE: blog_posts
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  content_html TEXT NOT NULL,
  category_id UUID NOT NULL REFERENCES public.blog_categories(id) ON DELETE RESTRICT,
  author_id UUID NOT NULL REFERENCES public.blog_authors(id) ON DELETE RESTRICT,
  featured_image_url TEXT,
  featured_image_alt TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published', 'archived')),
  published_at TIMESTAMPTZ,
  seo_title TEXT,
  meta_description TEXT,
  canonical_url TEXT,
  keywords TEXT[] NOT NULL DEFAULT '{}'::text[],
  faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
  internal_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  reading_time_minutes INTEGER NOT NULL DEFAULT 1 CHECK (reading_time_minutes >= 1),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_blog_posts_schedule_requires_date CHECK (
    status <> 'scheduled' OR published_at IS NOT NULL
  ),
  CONSTRAINT chk_blog_posts_featured_alt_required CHECK (
    featured_image_url IS NULL OR (featured_image_alt IS NOT NULL AND LENGTH(TRIM(featured_image_alt)) > 0)
  )
);

CREATE INDEX IF NOT EXISTS idx_blog_posts_public_listing
  ON public.blog_posts (status, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_blog_posts_category_public
  ON public.blog_posts (category_id, status, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_blog_posts_author
  ON public.blog_posts (author_id);

CREATE INDEX IF NOT EXISTS idx_blog_posts_featured
  ON public.blog_posts (is_featured, published_at DESC)
  WHERE status = 'published';

-- Automatic updated_at trigger
CREATE OR REPLACE FUNCTION public.update_blog_posts_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  IF NEW.status = 'published' AND NEW.published_at IS NULL THEN
    NEW.published_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_blog_posts_updated_at ON public.blog_posts;
CREATE TRIGGER trg_blog_posts_updated_at
  BEFORE INSERT OR UPDATE ON public.blog_posts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_blog_posts_updated_at();

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  -- blog_categories: public read, admin write
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'blog_categories' AND policyname = 'Public read blog_categories') THEN
    CREATE POLICY "Public read blog_categories"
      ON public.blog_categories
      FOR SELECT
      TO anon, authenticated
      USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'blog_categories' AND policyname = 'Admins manage blog_categories') THEN
    CREATE POLICY "Admins manage blog_categories"
      ON public.blog_categories
      FOR ALL
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.profiles
          WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.profiles
          WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
      );
  END IF;

  -- blog_authors: public read, admin write
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'blog_authors' AND policyname = 'Public read blog_authors') THEN
    CREATE POLICY "Public read blog_authors"
      ON public.blog_authors
      FOR SELECT
      TO anon, authenticated
      USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'blog_authors' AND policyname = 'Admins manage blog_authors') THEN
    CREATE POLICY "Admins manage blog_authors"
      ON public.blog_authors
      FOR ALL
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.profiles
          WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.profiles
          WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
      );
  END IF;

  -- blog_posts: public read ONLY published articles whose published_at <= NOW()
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'blog_posts' AND policyname = 'Public read published blog_posts') THEN
    CREATE POLICY "Public read published blog_posts"
      ON public.blog_posts
      FOR SELECT
      TO anon, authenticated
      USING (
        status = 'published'
        AND published_at IS NOT NULL
        AND published_at <= NOW()
      );
  END IF;

  -- Admins can read/create/update/delete all statuses (draft, scheduled, published, archived)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'blog_posts' AND policyname = 'Admins manage blog_posts') THEN
    CREATE POLICY "Admins manage blog_posts"
      ON public.blog_posts
      FOR ALL
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.profiles
          WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.profiles
          WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
      );
  END IF;
END $$;

-- ============================================================================
-- 5. SUPABASE STORAGE BUCKET: blog-media
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'blog-media',
  'blog-media',
  TRUE,
  5242880, -- 5 MB max upload
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Public read blog-media'
  ) THEN
    CREATE POLICY "Public read blog-media"
      ON storage.objects
      FOR SELECT
      TO anon, authenticated
      USING (bucket_id = 'blog-media');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Admins upload blog-media'
  ) THEN
    CREATE POLICY "Admins upload blog-media"
      ON storage.objects
      FOR INSERT
      TO authenticated
      WITH CHECK (
        bucket_id = 'blog-media'
        AND EXISTS (
          SELECT 1 FROM public.profiles
          WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Admins update blog-media'
  ) THEN
    CREATE POLICY "Admins update blog-media"
      ON storage.objects
      FOR UPDATE
      TO authenticated
      USING (
        bucket_id = 'blog-media'
        AND EXISTS (
          SELECT 1 FROM public.profiles
          WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Admins delete blog-media'
  ) THEN
    CREATE POLICY "Admins delete blog-media"
      ON storage.objects
      FOR DELETE
      TO authenticated
      USING (
        bucket_id = 'blog-media'
        AND EXISTS (
          SELECT 1 FROM public.profiles
          WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
      );
  END IF;
END $$;

-- ============================================================================
-- 6. SEED INITIAL CATEGORIES & GENUINE AUTHORS (Idempotent)
-- ============================================================================
INSERT INTO public.blog_categories (slug, name, description, seo_title, seo_description, sort_order)
VALUES
  (
    'ai-tools',
    'AI Tools',
    'In-depth reviews, workflows, and practical benchmarks of AI tools, LLM assistants, and automation platforms.',
    'AI Tools Reviews, Workflows & Guides | VayloAI',
    'Explore tested AI tools, LLM workflows, prompt engineering guides, and productivity reviews for modern teams and builders.',
    1
  ),
  (
    'software',
    'Software',
    'Software engineering insights, developer tooling, SaaS architecture, and career-ready technical guides.',
    'Software Engineering & Developer Tools | VayloAI',
    'Practical guides on modern software development, full-stack frameworks, engineering interviews, and SaaS platforms.',
    2
  ),
  (
    'technology',
    'Technology',
    'Analysis of cloud infrastructure, distributed systems, AI search (GEO), and global technology hiring trends.',
    'Technology Trends, Systems & Cloud Analysis | VayloAI',
    'Stay ahead with deep dives into distributed systems, cloud platforms, generative search optimization, and global tech trends.',
    3
  ),
  (
    'comparisons',
    'Comparisons',
    'Objective side-by-side comparisons of AI platforms, software stacks, and career tools.',
    'AI & Software Comparisons | VayloAI',
    'Side-by-side technical comparisons of AI tools, developer platforms, and software solutions based on real criteria.',
    4
  ),
  (
    'tutorials',
    'Tutorials',
    'Step-by-step tutorials for building AI systems, preparing for technical interviews, and optimizing ATS resumes.',
    'Step-by-Step AI, Coding & Career Tutorials | VayloAI',
    'Actionable, step-by-step tutorials covering AI engineering, system design, coding interviews, and resume optimization.',
    5
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.blog_authors (slug, name, role_title, bio, social_links)
VALUES
  (
    'diwanshu',
    'Diwanshu',
    'Founder & Editor, VayloAI',
    'Founder of VayloAI, focused on AI applications, developer tooling, and career engineering.',
    '{"linkedin": "https://linkedin.com/in/diwanshu", "github": "https://github.com/diwanshu200419-commits"}'::jsonb
  ),
  (
    'vayloai-editorial',
    'VayloAI Editorial',
    'Editorial Team',
    'VayloAI editorial group publishing verified guides on AI tools, software engineering, and technical careers.',
    '{}'::jsonb
  ),
  (
    'vayloai-engineering',
    'VayloAI Engineering Team',
    'Software & AI Engineering',
    'Engineering contributors sharing system design blueprints, full-stack guides, and production AI tutorials.',
    '{}'::jsonb
  )
ON CONFLICT (slug) DO NOTHING;
