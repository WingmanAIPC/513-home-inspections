import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/site/motion";
import { PageHero } from "@/components/site/sections";
import { Accent } from "@/components/site/ui";
import { formatDate, getPosts } from "@/lib/site/blog";

export const metadata: Metadata = {
  title: { absolute: "Home Inspection Blog | Fairfield, Cincinnati & Dayton OH | 513 Home Inspections" },
  description:
    "Practical home inspection advice for Ohio buyers, sellers and investors from Andy Waldner of 513 Home Inspections.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const posts = getPosts();
  return (
    <>
      <PageHero
        eyebrow="The 513 blog"
        title={
          <>
            Straight talk about <Accent>Ohio homes.</Accent>
          </>
        }
        lead="What inspectors look for, what the findings mean and how to use them when you buy or sell."
      />
      <section className="container-site pb-20 md:pb-28">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <Reveal key={post.slug} delay={0.05 * (index % 3)}>
              <Link
                href={`/${post.slug}`}
                className="group flex h-full flex-col rounded-4xl border border-line bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">{post.category}</p>
                <h2 className="mt-4 text-xl font-semibold leading-snug tracking-tight text-ink">{post.title}</h2>
                <p className="mt-3 flex-1 leading-relaxed text-muted">{post.description}</p>
                <p className="mt-6 flex items-center justify-between border-t border-line pt-5 text-sm text-subtle">
                  <span>
                    {formatDate(post.date)} · {post.minutes} min read
                  </span>
                  <ArrowUpRight className="size-4 text-ink transition group-hover:rotate-45" />
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
