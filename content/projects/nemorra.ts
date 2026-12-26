import type { Project } from "../types";

/** Copy from https://devpost.com/software/nemorra-helps-you-memorize-anything */
export const nemorra: Project = {
  slug: "nemorra",
  number: "02",
  title: "Nemorra",
  category: "Mixed Reality",
  statement: "Nemorra helps you memorize any information, from exam answers to presentation notes, using the 2,000-year-old memory palace trick, built right in your room.",
  summary: "Nemorra helps you memorize any information, from exam answers to presentation notes, using the 2,000-year-old memory palace trick, built right in your room.",
  context: "Meta VR Start Developer Competition 2026",
  theme: "dark",
  world: "palace",
  map: {
    nodes: [
      { kind: "source", title: "Textbook, notes or laptop" },
      { kind: "list", title: "Ideas around your room", rows: ["Desk", "Chair", "Window"], footer: "4–5 glowing balls" },
      { kind: "page", title: "Teach it back to Nem" },
    ],
  },
  story: [
    {
      id: "inspiration",
      label: "Inspiration",
      heading: "Why not bring the Memory Palace into the real world?",
      copy: [
        "**The Memory Palace technique** has been used for centuries. Peter of Ravenna used it to memorize the Bible, while ancient Roman orators like Cicero used it to remember lengthy public speeches and deliver them without notes.",
        "This technique is amazing, but building an entire palace in your mind and visualizing it takes time and practice, which can make it difficult for most people to get started. That got me thinking: Why not bring the Memory Palace into the real world? Instead of imagining every room and object in your head, what if you could actually **see and interact with them through VR**, making the experience of visualizing and remembering information easier.",
        "So, I ended up building **Nemorra**.",
      ],
    },
    {
      id: "what-it-does",
      label: "What it does",
      heading: "A Memory Palace inside your own room.",
      copy: [
        "Nemorra helps you remember information by turning it into a Memory Palace inside your own room. Instead of just reading and repeating things, you **place ideas around you** and use them to remember better, then has you **teach it back to Nem**, your AI tutor, to prove it stuck.",
      ],
      video: { youtube: "n49FQr_fcD0", title: "Nemorra demo video", poster: "/work/nemorra/nem.webp" },
      flow: { steps: ["Scan", "Select", "Break down", "Place", "Test", "Feedback"] },
      notes: [
        { title: "Scan your content", description: "Look at a textbook, notes or a laptop, and Nemorra picks up the text." },
        { title: "Select what to learn", description: "Use your fingers to select the paragraph you want to memorize." },
        { title: "Break it into smaller points", description: "Nem, your AI tutor, breaks the paragraph into 4–5 simple ideas. Each idea appears as a glowing ball." },
        { title: "Place ideas around your room", description: "Pick up these balls and place them on objects around you, like your desk, chair, window or bed. Each object becomes a reminder of an idea." },
        { title: "Test your memory", description: "Once you're done, Nem asks you to explain what you learned in your own words. It hides the answers and helps you recall each point." },
        { title: "Get feedback", description: "Nem gives you a score and tells you what you remembered correctly and what you missed. Everything works with simple hand gestures, so you don't need any controllers. You can also try it instantly with a sample paragraph." },
      ],
      shots: [
        { src: "/work/nemorra/meet-nem.webp", alt: "Meet Nem: she greets you and asks what you'd like to memorize" },
        { src: "/work/nemorra/scan.webp", alt: "Look at any page through the glowing frame, and Nem snaps a photo" },
        { src: "/work/nemorra/reading.webp", alt: "AI reads every word on the page in a few seconds" },
        { src: "/work/nemorra/select.webp", alt: "Tap the parts you want to memorize, and they light up in amber" },
        { src: "/work/nemorra/palace.webp", alt: "Each sentence lives on a real object, joined in order by a golden thread" },
        { src: "/work/nemorra/score.webp", alt: "Teach Nem out loud, then get your score, a compliment and a tip" },
      ],
    },
    {
      id: "how-we-built-it",
      label: "How we built it",
      nav: "Build",
      heading: "Using Unity and Meta's XR SDK",
      notes: [
        { title: "Scanning text", description: "Used Meta's Passthrough Camera API to capture pages from books, notes or screens. An AI model reads the text and displays it as a floating hologram. Users can then select the paragraph they want to learn using their fingers." },
        { title: "Breaking down information", description: "AI takes the selected paragraph and breaks it into 4-5 smaller key points. Each point is turned into a glowing ball that users can pick up and move." },
        { title: "Building a memory palace", description: "Used Meta's Mixed Reality Utility Kit (MRUK) to understand the user's room and find surfaces like desks, walls and chairs. Users can place the glowing balls around their room, and spatial anchors help keep them in position." },
        { title: "Testing what you remember", description: "Users explain what they've learned out loud, while speech-to-text captures their response. AI compares their explanation with the original content to check how much they've remembered." },
        { title: "Giving feedback", description: "Once the user finishes, AI calculates a score and gives them a tip. Each ball also changes color to show which points they remembered correctly, partially remembered or missed." },
        { title: "Bringing Nem to life", description: "I designed and modelled Nem, the AI tutor, in Blender and brought her into Unity. Also added animations for greeting, listening and celebrating to make the experience more interactive." },
        { title: "Designing the experience", description: "Before developing the app, I created concept art and mapped out the complete user journey in Figma. This helped us plan how each part of the experience would look and work before building it." },
      ],
      builtWith: ["Blender", "Unity"],
    },
    {
      id: "challenges",
      label: "Challenges we ran into",
      nav: "Challenges",
      heading: "No headset, and an AI that had to grade fairly.",
      notes: [
        { title: "Building without a headset", description: "I didn't have a Meta Quest headset initially during development, so I had to build and test everything using the Meta XR Simulator. Made the most of the simulator by testing hand gestures like pinch and grab, placing objects on simulated surfaces, and testing the complete experience." },
        { title: "Making AI grade fairly", description: "Everyone explains things differently, even when they understand the same concept. Challenge was getting AI to understand different ways of explaining an idea and accurately match them with the original key points." },
      ],
    },
    {
      id: "accomplishments",
      label: "Accomplishments that we're proud of",
      nav: "Impact",
      heading: "Tested with real students",
      copy: [
        "I got a **3rd-year law student** to try Nemorra while preparing for her end-semester exams. I also tested it for **my own presentation**. It helped me remember key points without having to carry paper notes or keep reading from them while presenting.",
      ],
    },
    {
      id: "learned",
      label: "What we learned",
      nav: "Learnings",
      heading: "Teaching helps you remember better",
      copy: [
        "Testing Nemorra with students helped me understand what makes the experience useful. I realized that **keeping things simple, guiding users step by step and having a friendly AI tutor** matters more than adding too many features.",
        "I learned that simply recognizing or reading information doesn't mean you've actually remembered it. Asking users to **explain what they learned to Nem** helps check what they really understood and what they still need to work on.",
      ],
    },
    {
      id: "next",
      label: "What's next for Nemorra",
      nav: "What's next",
      heading: "Giving people a reason to keep coming back.",
      copy: [
        "I believe VR has a huge opportunity in **everyday productivity and learning**, whether it's helping people practice dance, explore art, learn music or improve at sports. These aren't just experiences people try once; they can become a part of their everyday lives. I see Nemorra as an example of this potential. It solves a real problem while making the experience smooth and engaging, giving people a reason to keep coming back and using it.",
      ],
      notes: [
        { title: "Remember and revise", description: "I want to let users revisit their memory palaces the next day, after 3 days, or in a week, with short revision sessions timed around when they're likely to start forgetting what they learned." },
        { title: "More palaces, more subjects", description: "Users will be able to create separate memory palaces for different exams, courses, speeches or topics, and track their progress over time." },
        { title: "Make adding notes easier", description: "I plan to add support for scanning multiple pages and importing notes, PDFs and presentations, instead of working with just one paragraph at a time." },
        { title: "Launch on the Meta Horizon Store", description: "I plan to launch Nemorra in Spring 2027, with support for Meta's upcoming VR glasses as well." },
      ],
      links: [
        { label: "GitHub repo", href: "https://github.com/kshitijlearns/nemmora-2" },
        { label: "Devpost", href: "https://devpost.com/software/nemorra-helps-you-memorize-anything" },
      ],
    },
  ],
};
