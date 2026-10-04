import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign your inspection agreement",
  // Signing links are private: keep them out of search engines and link previews.
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function SignLayout({ children }: LayoutProps<"/sign">) {
  return children;
}
