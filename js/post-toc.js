(function () {
    var toc = document.getElementById('post-toc');
    var toggle = document.getElementById('toc-toggle');
    var panel = document.getElementById('toc');

    toc.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && toc.open) {
            toc.open = false;
            toggle.focus();
        }
    });

    panel.addEventListener('click', function (event) {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (!event.target.closest('.toc-link[href]')) return;

        var root = document.documentElement;
        root.classList.add('toc-smooth-scroll');
        toc.open = false;

        // Keep smooth scrolling enabled while the browser starts native fragment navigation.
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                root.classList.remove('toc-smooth-scroll');
            });
        });
    });

    document.addEventListener('click', function (event) {
        if (toc.open && !toc.contains(event.target)) toc.open = false;
    }, true);

    var list = panel.querySelector('.toc');
    var sections = Array.from(list.querySelectorAll('.toc-link[href^="#"]'), function (link) {
        return { link: link, heading: document.getElementById(decodeURIComponent(link.hash.slice(1))) };
    }).filter(function (section) {
        return section.heading;
    });

    if (!sections.length) return;

    var currentLink = null;
    var scrollFrame = null;

    function updateCurrentSection(revealCurrent) {
        if (!toc.open) return;

        var page = document.scrollingElement;
        var atPageBottom = page.scrollTop > 0 && page.scrollHeight - page.clientHeight - page.scrollTop <= 2;
        var readingLine = atPageBottom ? window.innerHeight : 24;
        var nextLink = null;

        for (var index = sections.length - 1; index >= 0; index--) {
            var bounds = sections[index].heading.getBoundingClientRect();
            if (bounds.height > 0 && bounds.top <= readingLine) {
                nextLink = sections[index].link;
                break;
            }
        }

        if (nextLink !== currentLink) {
            if (currentLink) currentLink.removeAttribute('aria-current');
            if (nextLink) nextLink.setAttribute('aria-current', 'location');
            currentLink = nextLink;
            revealCurrent = true;
        }

        if (!currentLink || !revealCurrent) return;

        var activeItem = currentLink.getBoundingClientRect();
        var visibleList = list.getBoundingClientRect();
        if (activeItem.top < visibleList.top) {
            list.scrollTop += activeItem.top - visibleList.top;
        } else if (activeItem.bottom > visibleList.bottom) {
            list.scrollTop += activeItem.bottom - visibleList.bottom;
        }
    }

    window.addEventListener('scroll', function () {
        if (!toc.open || scrollFrame !== null) return;
        scrollFrame = requestAnimationFrame(function () {
            scrollFrame = null;
            updateCurrentSection(false);
        });
    }, { passive: true });

    toc.addEventListener('toggle', function () {
        updateCurrentSection(true);
    });

    window.addEventListener('resize', function () {
        updateCurrentSection(true);
    });
})();
