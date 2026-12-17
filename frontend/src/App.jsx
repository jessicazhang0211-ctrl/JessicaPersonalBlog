import { useEffect, useState } from 'react'

const fallbackPosts = [
  {
    id: 1,
    title: '你好，世界',
    summary: '这是我的第一篇博客，记录正在发生的思考与微小的灵感。',
    category: '生活',
    publishedAt: '2026-11-01',
  },
  {
    id: 2,
    title: '在日常里寻找答案',
    summary: '保持好奇，认真生活，把每一次出发都写成值得回看的故事。',
    category: '随笔',
    publishedAt: '2026-10-24',
  },
]

function App() {
  const [posts, setPosts] = useState(fallbackPosts)
  const [sceneScrolled, setSceneScrolled] = useState(false)

  useEffect(() => {
    fetch('/api/posts')
      .then((response) => {
        if (!response.ok) throw new Error('文章加载失败')
        return response.json()
      })
      .then(setPosts)
      .catch(() => {
        // 后端尚未启动时仍展示初始内容，方便预览前端。
      })
  }, [])

  useEffect(() => {
    let lastScrollY = window.scrollY
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      const disappearThreshold = window.innerHeight * 0.6
      if (currentScrollY > disappearThreshold && currentScrollY > lastScrollY) setSceneScrolled(true)
      if (currentScrollY <= 10) setSceneScrolled(false)
      lastScrollY = currentScrollY
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <main>
      <section className={`home-scene ${sceneScrolled ? 'scene-scrolled' : ''}`} aria-label="Jessica 的博客首页插画">
        <div className="scene-canvas">
          <img className="scene-layer balloons" src="/picture/balloons.png" alt="" />
          <img className="scene-layer stars" src="/picture/stars.png" alt="" />
          <div className="scene-layer hello-group">
            <img className="hello-shadow" src="/picture/hello-shadow.png" alt="" />
            <img className="hello" src="/picture/hello.png" alt="Hello" />
          </div>
          <img className="scene-layer sun" src="/picture/sun.png" alt="" />
          <img className="scene-layer glasses" src="/picture/glasses.png" alt="" />
          <div className="scene-layer jessica-group">
            <img className="jessica-shadow" src="/picture/jessica-shadow.png" alt="" />
            <img className="jessica" src="/picture/jessica.png" alt="Jessica" />
          </div>
          <img className="scene-layer im" src="/picture/im.png" alt="I'm" />
          <img className="scene-layer seeker" src="/picture/seeker.png" alt="I'm a seeker." />
          <img className="scene-layer cat" src="/picture/cat.png" alt="" />
          <img className="scene-layer light" src="/picture/light.png" alt="" />
          <img className="scene-layer people" src="/picture/people.png" alt="" />
          <img className="scene-layer quote-text" src="/picture/quote-text.png" alt="I know that I know nothing — Socrates" />
        </div>
        <a className="scroll-hint" href="#posts" aria-label="向下查看文章">
          <span>SCROLL</span>
          <strong>↓</strong>
        </a>
      </section>

      <section className="posts-section shell" id="posts">
        <div className="section-heading">
          <div>
            <p className="eyebrow">LATEST NOTES</p>
            <h2>最近的文章</h2>
          </div>
          <span className="section-mark">✳</span>
        </div>
        <div className="post-grid">
          {posts.map((post) => (
            <article className="post-card" key={post.id}>
              <div className="post-meta"><span>{post.category}</span><time>{post.publishedAt}</time></div>
              <h3>{post.title}</h3>
              <p>{post.summary}</p>
              <a href="#posts">阅读全文 <span>↗</span></a>
            </article>
          ))}
        </div>
      </section>

      <section className="about shell" id="about">
        <div className="about-image"><img src="/picture/cat.png" alt="猫咪插画" /></div>
        <div>
          <p className="eyebrow">A LITTLE ABOUT ME</p>
          <h2>温柔地观察，<br />认真地生活。</h2>
          <p>我喜欢画画、阅读和创造一些有趣的东西。希望在这个小小的角落里，和你分享我的所见、所想。</p>
        </div>
      </section>

      <footer className="footer shell" id="contact">
        <span>© 2026 Jessica</span>
        <span>Made with curiosity & kindness</span>
      </footer>
    </main>
  )
}

export default App
