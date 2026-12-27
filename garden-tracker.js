

(() => {

  "use strict";

  const ANALYTICS_URL =

    "https://vuon-tam-thuc-analytics.phupham2025.workers.dev";

  let selectedBookTitle = "";

  function getSection() {

    const path = location.pathname.toLowerCase();

    if (path.includes("thi-am")) return "Thi Âm";

    if (path.includes("hien-nha")) return "Hiên Nhà";

    if (path.includes("ho-nuoc")) return "Hồ Nước";

    if (path.includes("vuon-hoa")) return "Khu Vườn Hoa";

    if (path.includes("go-cao")) return "Gò Cao";

    return "Khu Vườn Tâm Thức";

  }

  function sendEvent(event, title = "") {

    const payload = {

      event,

      path: location.pathname,

      title: String(title || document.title).trim().slice(0, 200),

      section: getSection()

    };

    fetch(ANALYTICS_URL, {

      method: "POST",

      mode: "cors",

      credentials: "omit",

      headers: {

        "Content-Type": "application/json"

      },

      body: JSON.stringify(payload),

      keepalive: true

    }).catch(() => {

      // Analytics không được làm gián đoạn trải nghiệm đọc.

    });

  }

  function getElementTitle(element) {

    return (

      element.getAttribute("aria-label") ||

      element.getAttribute("title") ||

      element.innerText ||

      element.textContent ||

      document.title

    ).trim().slice(0, 200);

  }

  // Ghi nhận lượt mở trang.

  if (document.readyState === "loading") {

    document.addEventListener("DOMContentLoaded", () => {

      sendEvent("page_view");

    }, { once: true });

  } else {

    sendEvent("page_view");

  }

  // Ghi nhận mở bài thơ và chọn/mở sách.

  document.addEventListener("click", (event) => {

    const poemLink = event.target.closest("a.poem");

    if (poemLink) {

      sendEvent("book_open", getElementTitle(poemLink));

      return;

    }

    const cupButton = event.target.closest("#cups button");

    if (cupButton) {

      selectedBookTitle = getElementTitle(cupButton);

      sendEvent("book_select", selectedBookTitle);

      return;

    }

    const openBookButton = event.target.closest("#open-book");

    if (openBookButton) {

      const titleElement = document.querySelector(

        "#book-title, #dialog-title, .dialog-title"

      );

      const title = titleElement

        ? getElementTitle(titleElement)

        : selectedBookTitle;

      sendEvent("book_open", title || "Sách tại Hiên Nhà");

    }

  }, true);

  // Chỉ ghi nhận khi âm thanh thực sự bắt đầu phát.

  document.addEventListener("play", (event) => {

    if (event.target instanceof HTMLAudioElement) {

      const audio = event.target;

      const playerTitle =

        audio.getAttribute("data-title") ||

        audio.getAttribute("aria-label") ||

        audio.closest("[data-title]")?.getAttribute("data-title") ||

        document.title;

      sendEvent("audio_play", playerTitle);

    }

    if (event.target instanceof HTMLVideoElement) {

      const video = event.target;

      // Bỏ qua video nền tự chạy, thường là video muted + autoplay.

      if (video.autoplay && video.muted) return;

      const videoTitle =

        video.getAttribute("data-title") ||

        video.getAttribute("aria-label") ||

        document.title;

      sendEvent("video_play", videoTitle);

    }

  }, true);

})();
