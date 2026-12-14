import type { Metadata } from 'next';
import Link from 'next/link';
import '@/styles/about.css';

export const metadata: Metadata = {
  title: '关于我 \\ Christurbo',
  description:
    'Chris 的个人介绍：对技术保持好奇，关注人工智能、软件工程与工业技术，保持开放，独立思考，持续实践。',
};

/** 兴趣方向：标题保留英文原文，中文名作为注解，与正文的中文叙述形成对照 */
const interests = [
  {
    name: 'Artificial Intelligence',
    cn: '人工智能',
    text: '关注大语言模型、AI Agents 以及人工智能与传统软件的结合。我尤其感兴趣的是，AI 如何从一个辅助工具，逐渐成为能够理解问题、调用工具并完成实际任务的智能系统。',
  },
  {
    name: 'Software Engineering',
    cn: '软件工程',
    text: '喜欢研究软件架构、开发工具和工程实践。从一个想法出发，逐步设计、实现并完善一个真正可用的产品，是我享受的过程。',
  },
  {
    name: 'Industrial Technology',
    cn: '工业技术',
    text: '关注工业软件、数字化与智能制造。我相信软件与工程技术的交叉领域仍然有很大的探索空间，也期待看到人工智能为传统工业带来的新可能。',
  },
  {
    name: 'Automotive & Mechanical Engineering',
    cn: '汽车与机械',
    text: '对汽车工业、机械设计和工程技术有着浓厚的兴趣。相比单纯关注产品本身，我也喜欢了解其背后的技术、设计理念与工程取舍。',
  },
];

const explorations = [
  '探索 AI Agents 与智能体工作流。',
  '研究工业软件与人工智能的融合。',
  '通过个人项目学习软件工程与产品开发。',
  '尝试将想法转化为可以运行、使用和不断改进的作品。',
];

/** 三条信念：左标签、右短句，拆成三栏比连写成一段更好读 */
const principles = [
  { label: '好奇心', text: '是探索的起点。' },
  { label: '独立思考', text: '是形成判断的基础。' },
  { label: '持续实践', text: '让想法拥有真正的价值。' },
];

const focusTags = ['人工智能', '软件工程', '工业技术', '汽车与机械'];

export default function AboutPage() {
  return (
    <main className="shell about">
      {/* 开篇：英文自报家门 + 中文自述，正文与博客文章同一套衬线排版 */}
      <header className="about__hero">
        <p className="about__eyebrow">关于我 \ Christurbo</p>
        <h1 className="about__title">Hi, I&rsquo;m Chris.</h1>
        <p className="about__lede">
          Curious about technology, fascinated by the world, and always
          exploring what&rsquo;s next.
        </p>

        <ul className="about__tags">
          {focusTags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>

        <div className="about__prose about__intro">
          <p>一名对技术保持好奇、喜欢动手实践，也热衷于探索新事物的大学生。</p>
          <p>
            我目前的学习与探索主要围绕工业软件、人工智能和软件开发展开。我对技术的兴趣不局限于某一个领域，而是更喜欢观察不同技术之间如何产生联系，以及它们如何改变我们理解和改造现实世界的方式。
          </p>
          <p>
            对我来说，学习不只是获取知识，更重要的是建立自己的理解，并尝试把想法变成现实。
          </p>
        </div>
      </header>

      <section className="grid about__section" aria-labelledby="about-interests">
        <div className="about__label">
          <span className="about__num">01</span>
          <h2 className="about__heading" id="about-interests">
            兴趣
          </h2>
          <span className="about__headingEn">Interests</span>
        </div>

        <div className="about__body">
          <div className="about__interests">
            {interests.map((item, index) => (
              <article className="about-interest" key={item.name}>
                <h3 className="about-interest__title">
                  <span className="about-interest__num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {item.name}
                  <span className="about-interest__cn">{item.cn}</span>
                </h3>
                <p className="about-interest__text">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="grid about__section" aria-labelledby="about-exploring">
        <div className="about__label">
          <span className="about__num">02</span>
          <h2 className="about__heading" id="about-exploring">
            正在探索
          </h2>
          <span className="about__headingEn">Currently Exploring</span>
        </div>

        <div className="about__body">
          <div className="about__prose">
            <p>我一直在尝试拓展自己的技术边界。</p>
          </div>

          <ul className="about__explore">
            {explorations.map((item) => (
              <li className="about__exploreItem" key={item}>
                <span className="about__exploreMark" aria-hidden="true">
                  —
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="about__prose about__prose--after">
            <p>
              这些探索未必总有明确的终点，但我很享受从陌生到理解、从想法到实现的过程。
            </p>
          </div>
        </div>
      </section>

      <section className="grid about__section" aria-labelledby="about-beyond">
        <div className="about__label">
          <span className="about__num">03</span>
          <h2 className="about__heading" id="about-beyond">
            技术之外
          </h2>
          <span className="about__headingEn">Beyond Technology</span>
        </div>

        <div className="about__body">
          <div className="about__prose">
            <p>技术之外，我也对很多事情保持兴趣。</p>
            <p>
              我喜欢汽车，喜欢了解不同领域的发展历史与背后的故事，也期待有机会去更多地方，认识有趣的人，接触不同的文化。
            </p>
          </div>

          <blockquote className="about__quote">
            我始终觉得，一个人的视野不应该被当下所限制。
          </blockquote>

          <div className="about__prose">
            <p>保持开放，接触不同的事物，才能不断形成新的想法。</p>
          </div>
        </div>
      </section>

      <section className="grid about__section" aria-labelledby="about-thoughts">
        <div className="about__label">
          <span className="about__num">04</span>
          <h2 className="about__heading" id="about-thoughts">
            想法
          </h2>
          <span className="about__headingEn">Thoughts</span>
        </div>

        <div className="about__body">
          <div className="about__prose">
            <p>我不给自己设限。</p>
            <p>
              相比成为某个领域的专家，我更愿意保持探索的状态；相比盲目追逐新技术，我更在意理解技术真正能够解决什么问题。
            </p>
          </div>

          <div className="about__principles">
            {principles.map((item) => (
              <div className="about-principle" key={item.label}>
                <span className="about-principle__label">{item.label}</span>
                <p className="about-principle__text">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid about__section" aria-labelledby="about-here">
        <div className="about__label">
          <span className="about__num">05</span>
          <h2 className="about__heading" id="about-here">
            这里
          </h2>
          <span className="about__headingEn">Here</span>
        </div>

        <div className="about__body">
          <div className="about__prose">
            <p className="about__hereLede">
              This is my little corner on the internet.
            </p>
            <p>
              这里记录我的技术学习、项目实践、研究思考，以及生活中那些值得留下的观察。
            </p>
            <p>有些文章是经验总结，有些是对问题的思考，也有些只是某个阶段的记录。</p>
          </div>

          <p className="about__signoff">
            Stay curious. Think independently. Keep building.
          </p>

          <div className="about__links">
            <Link className="about__link" href="/blog/">
              读读文章 →
            </Link>
            <a
              className="about__link"
              href="https://github.com/christurbo-m"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub ↗
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
