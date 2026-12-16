import type { PublicWeddingProps } from "@/components/public/public-wedding";

const photo = (id: string, src: string) => ({
  id,
  media_type: "image" as const,
  alt_en: "Wedding photograph",
  alt_my: "မင်္ဂလာဓာတ်ပုံ",
  is_cover: id === "1",
  signedUrl: src,
});

export const silkRibbonDemo: PublicWeddingProps = {
  theme: { palette: "silk", motion: "classic", font: "romantic" },
  music: null,
  musicTracks: [
    {
      id: "demo-song-you-are-the-reason",
      alt_en: "You Are the Reason — Calum Scott",
      alt_my: "You Are the Reason — Calum Scott",
      signedUrl: "/music/you-are-the-reason.mp3",
    },
    {
      id: "demo-song-a-thousand-years",
      alt_en: "A Thousand Years — Christina Perri",
      alt_my: "A Thousand Years — Christina Perri",
      signedUrl: "/music/a-thousand-years.mp3",
    },
    {
      id: "demo-song-until-i-found-you",
      alt_en: "Until I Found You — Stephen Sanchez",
      alt_my: "Until I Found You — Stephen Sanchez",
      signedUrl: "/music/until-i-found-you.mp3",
    },
    {
      id: "demo-song-10000-hours",
      alt_en: "10,000 Hours — Dan + Shay & Justin Bieber",
      alt_my: "10,000 Hours — Dan + Shay & Justin Bieber",
      signedUrl: "/music/10000-hours.mp3",
    },
    {
      id: "demo-song-thinking-out-loud",
      alt_en: "Thinking Out Loud — Ed Sheeran",
      alt_my: "Thinking Out Loud — Ed Sheeran",
      signedUrl: "/music/thinking-out-loud.mp3",
    },
    {
      id: "demo-song-perfect",
      alt_en: "Perfect — Ed Sheeran",
      alt_my: "Perfect — Ed Sheeran",
      signedUrl: "/music/perfect.mp3",
    },
  ],
  story: {
    content_en: {
      title: "A story written together",
      body: "From the first hello to the quiet moments that followed, every chapter brought Wai Yan Phyo and Eaindray Moe Sett closer to this day. With their families beside them, they look forward to beginning the next one together.",
    },
    content_my: {
      title: "အတူရေးဖွဲ့ခဲ့သော ဇာတ်လမ်း",
      body: "ပထမဆုံးတွေ့ဆုံချိန်မှ ယနေ့အထိ အမှတ်တရတိုင်းက Wai Yan Phyo နှင့် Eaindray Moe Sett ကို ပိုမိုနီးကပ်စေခဲ့ပါတယ်။ မိသားစုများနှင့်အတူ ဘဝခရီးသစ်ကို စတင်ဖို့ မျှော်လင့်နေကြပါတယ်။",
    },
  },
  messages: [],
  media: [
    photo(
      "1",
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
    ),
    photo(
      "2",
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
    ),
  ],
  events: [
    {
      id: "e1",
      wedding_id: "w1",
      title_en: "Wedding ceremony & reception",
      title_my: "မင်္ဂလာအခမ်းအနားနှင့် ဧည့်ခံပွဲ",
      description_en: "Join us from 9:00 AM to 12:00 PM.",
      description_my: "နံနက် ၉ နာရီမှ မွန်းတည့် ၁၂ နာရီအထိ ကြွရောက်ချီးမြှင့်ပါရန် ဖိတ်ကြားအပ်ပါသည်။",
      starts_at: "2027-02-06T02:30:00.000Z",
      ends_at: "2027-02-06T05:30:00.000Z",
      venue_name_en: "R4GX+V88",
      venue_name_my: "R4GX+V88",
      address: "Yangon, Myanmar",
      directions_url:
        "https://www.google.com/maps/search/?api=1&query=R4GX%2BV88%2C%20Yangon%2C%20Myanmar",
      sort_order: 1,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
  ],
  wedding: {
    id: "w1",
    owner_id: "o1",
    template_id: null,
    slug: "wai-yan-phyo-eaindray-moe-sett",
    status: "published",
    is_public: true,
    wedding_date: "2027-02-05T17:30:00.000Z",
    timezone: "Asia/Yangon",
    content_en: {
      couple_names: "Wai Yan Phyo & Eaindray Moe Sett",
      invitation: "With hearts full of happiness we announce our wedding",
      family_names: "",
      family_announcement:
        "With hearts full of happiness we announce our wedding",
      dress_code: "Party Attire",
      gift_information: "Your presence would be the greatest gift we could receive.",
    },
    content_my: {
      couple_names: "Wai Yan Phyo & Eaindray Moe Sett",
      invitation: "မင်္ဂလာပွဲသို့ ဖိတ်ကြားအပ်ပါသည်",
      family_names: "",
      family_announcement: "",
      dress_code: "ပါတီဝတ်စုံ",
      gift_information: "",
    },
    published_at: null,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
};
