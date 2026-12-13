export default function AboutPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-20">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="text-5xl font-bold tracking-tight mb-6 text-foreground">关于</h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            欢迎来到我的个人网站和作品集。我热衷于设计、开发，以及创造能解决实际问题的美观数字体验。
          </p>
        </div>

        <div className="space-y-6">
          <section>
            <h2 className="text-2xl font-bold mb-3 text-foreground">背景</h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              同时具备设计和开发背景，我能为每个项目带来独特的视角。我相信伟大的产品来自于对技术约束和用户需求的深刻理解。
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-foreground">设计理念</h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              我致力于创造不仅功能完整，而且美观直观的数字体验。每个设计决策都应该服于目的，每行代码都应该清晰易维护。
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-foreground">技能</h2>
            <div className="grid grid-cols-2 gap-6 mt-4">
              <div>
                <h3 className="font-semibold mb-2 text-foreground">设计</h3>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>UI/UX 设计</li>
                  <li>设计系统</li>
                  <li>Figma & 原型设计</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2 text-foreground">开发</h3>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>前端 (React, Next.js)</li>
                  <li>TypeScript</li>
                  <li>Tailwind CSS</li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
