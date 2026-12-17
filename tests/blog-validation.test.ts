import assert from "node:assert";
import { CreateBlogPostSchema, UpdateBlogPostSchema } from "@/lib/blog/validation";

export function runBlogValidationTests() {
  // 1. Partial publish PATCH must never inject default empty arrays/strings that overwrite DB data
  const publishPatch = UpdateBlogPostSchema.parse({ status: "published" });
  assert.strictEqual(publishPatch.status, "published");
  assert.strictEqual(publishPatch.faqs, undefined, "UpdateBlogPostSchema leaked faqs default");
  assert.strictEqual(publishPatch.keywords, undefined, "UpdateBlogPostSchema leaked keywords default");
  assert.strictEqual(publishPatch.internal_links, undefined, "UpdateBlogPostSchema leaked internal_links default");
  assert.strictEqual(publishPatch.excerpt, undefined, "UpdateBlogPostSchema leaked excerpt default");
  assert.strictEqual(publishPatch.is_featured, undefined, "UpdateBlogPostSchema leaked is_featured default");

  // 2. Full creation still applies safe defaults when optional fields are omitted
  const created = CreateBlogPostSchema.parse({
    title: "Sample Production Engineering Guide",
    content_html: "<h2>Overview</h2><p>Detailed editorial analysis for testing.</p>",
    category_id: "550e8400-e29b-41d4-a716-446655000001",
    author_id: "550e8400-e29b-41d4-a716-446655000002",
  });
  assert.strictEqual(created.status, "draft");
  assert.deepStrictEqual(created.faqs, []);
  assert.deepStrictEqual(created.keywords, []);
}

runBlogValidationTests();
