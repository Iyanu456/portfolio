"use client";

import { useState } from "react";
import { PostCard } from "@/components/post-card";
import type { PostCardData } from "@/components/post-card";

const PAGE_SIZE = 3;

export default function BlogPostList({ posts }: { posts: PostCardData[] }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const visible = posts.slice(0, visibleCount);
  const remaining = posts.length - visible.length;

  return (
    <div>
      <div className="space-y-0">
        {visible.map((post, index) => (
          <PostCard key={post.slug} post={post} index={index} />
        ))}
      </div>

      {remaining > 0 && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-paper"
          >
            See more ({remaining} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
