import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navigation from "@/components/navigation";
import { getBlogCategories } from "@/lib/markdown";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Christurbo",
  description: "Personal portfolio and blog",
};

/*
  首屏主题脚本：在 HTML 解析阶段同步执行，早于浏览器第一次绘制。
  顺序是「用户存过的选择 > 系统偏好」；没有存过（或存了个不认识的值）就跟随系统。
  try/catch 兜住 localStorage 被禁用的情况（隐私模式、第三方 cookie 拦截等）。
*/
const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("theme");var d=s==="dark"?true:s==="light"?false:window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // 分类在构建期从 frontmatter 汇总，作为导航下拉菜单的数据源
  const blogCategories = getBlogCategories();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      // 内联脚本会在 React hydrate 之前改动 <html> 的 class，这里是预期行为
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Navigation categories={blogCategories} />
        {children}
      </body>
    </html>
  );
}
