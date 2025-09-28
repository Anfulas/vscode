const sections = document.querySelectorAll('section');

gsap.registerPlugin(ScrollTrigger);

sections.forEach((dom) => {
    gsap.fromTo(
        dom,
        {
            backgroundPositionY: `-${window.innerHeight / 2}px`,
        },
        {
            backgroundPositionY: `${window.innerHeight / 2}px`,
            ease: 'none',
            scrollTrigger: {
                trigger: dom,
                scrub: true,
            },
        }
    );
});

// 监听键盘事件
document.addEventListener('keydown', (event) => {
    const currentScroll = window.scrollY; // 当前滚动位置
    const scrollAmount = 100; // 每次滚动的距离（可以根据需要调整）

    if (event.key === 'ArrowDown') {
        // 向下滚动
        window.scrollTo({
            top: currentScroll + scrollAmount,
            behavior: 'smooth', // 平滑滚动
        });
        event.preventDefault(); // 阻止默认的滚动行为
    } else if (event.key === 'ArrowUp') {
        // 向上滚动
        window.scrollTo({
            top: currentScroll - scrollAmount,
            behavior: 'smooth', // 平滑滚动
        });
        event.preventDefault(); // 阻止默认的滚动行为
    }
});