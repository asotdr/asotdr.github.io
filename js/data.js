// Edit this file to change the novel details and add chapters.
const NOVEL = {
  title: "Your Novel Title",
  author: "Author Name",
  synopsis: "Write your synopsis here.\n\nA blank line (\\n\\n) starts a new paragraph.",
  cover: "images/cover.svg",
  raws: "https://example.com",
  volumes: [
    { title: "Volume 1", chapters: [
      // id = file name in /chapters (without .html)
      { id: "v1c1", title: "Chapter 1: The Beginning", date: "2026-12-29" },
      { id: "v1c2", title: "Chapter 2: What Comes Next", date: "2026-12-29" },
    ]},
    // { title: "Volume 2", chapters: [] },
  ]
};
