// 阳光光标效果脚本
// 功能：
// 1. 隐藏系统光标，使用一个发光圆点跟随鼠标；
// 2. 使用 requestAnimationFrame 做缓动，让跟随更柔和；
// 3. 当鼠标离开窗口时渐隐，当进入时渐显。

(function () {
  const sunCursor = document.getElementById('sun-cursor');
  if (!sunCursor) return;

  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let currentX = targetX;
  let currentY = targetY;
  const ease = 0.16; // 缓动系数：值越小越“拖尾”

  // 鼠标移动时记录目标位置
  window.addEventListener('mousemove', (event) => {
    targetX = event.clientX;
    targetY = event.clientY;

    // 第一次移动时确保光标显示
    sunCursor.style.opacity = '1';
  });

  // 鼠标移出窗口时，让光标渐隐
  window.addEventListener('mouseleave', () => {
    sunCursor.style.opacity = '0';
  });

  // 核心动画循环：当前位置缓慢追随目标位置
  function animate() {
    currentX += (targetX - currentX) * ease;
    currentY += (targetY - currentY) * ease;

    sunCursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate3d(-50%, -50%, 0)`;

    requestAnimationFrame(animate);
  }

  animate();

  // 背景音乐按钮逻辑（简单版本）
  const music = document.getElementById('bg-music');
  const toggleBtn = document.getElementById('music-toggle');

  if (music && toggleBtn) {
    const MUSIC_STATE_KEY = 'bgMusicState';
    let isPlaying = false;

    const updateToggleState = () => {
      const label = isPlaying ? '关闭声音' : '开启声音';
      toggleBtn.setAttribute('aria-label', label);
      toggleBtn.setAttribute('title', label);
      toggleBtn.classList.toggle('is-playing', isPlaying);
    };

    const persistState = () => {
      localStorage.setItem(MUSIC_STATE_KEY, isPlaying ? 'on' : 'off');
    };

    const setState = (playing) => {
      isPlaying = playing;
      updateToggleState();
      persistState();
    };

    const ensureSource = () => {
      if (music.src) return true;
      alert('请先在 index.html 中为《克林》设置正确的音频文件路径。');
      return false;
    };

    const tryPlay = async () => {
      if (!ensureSource()) return;
      await music.play();
      setState(true);
    };

    const stopMusic = () => {
      music.pause();
      setState(false);
    };

    updateToggleState();

    toggleBtn.addEventListener('click', async () => {
      try {
        if (isPlaying) {
          stopMusic();
        } else {
          await tryPlay();
        }
      } catch (err) {
        console.error('背景音乐播放失败：', err);
      }
    });

    const savedState = localStorage.getItem(MUSIC_STATE_KEY);
    if (savedState === 'on') {
      tryPlay().catch(() => {
        const resumeOnInteract = async () => {
          window.removeEventListener('pointerdown', resumeOnInteract);
          try {
            await tryPlay();
          } catch (err) {
            console.error('背景音乐播放失败：', err);
          }
        };
        window.addEventListener('pointerdown', resumeOnInteract, { once: true });
      });
    } else {
      stopMusic();
    }
  }
})();


