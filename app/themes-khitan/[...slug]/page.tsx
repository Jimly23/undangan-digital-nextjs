"use client";

import Image from 'next/image'
import { useParams } from 'next/navigation';
import { ArrowLeft, CircleAlert, Volume2, VolumeX, Lightbulb, LightbulbOff, MessageSquare, MessageSquareDashed, QrCode } from 'lucide-react';
import { useState, useEffect, useCallback, useRef, type ReactNode } from 'react';
import { api } from '@/api/api';
import Galeri from '@/src/sections-khitan/Galeri';
import Rsvp from '@/src/sections-khitan/Rsvp';
import Gift from '@/src/sections-khitan/Gift';
import LoveStory from '@/src/sections-khitan/LoveStory';
import Date from '@/src/sections-khitan/Date';
import Dresscode from '@/src/sections-khitan/Dresscode';
import About from '@/src/sections-khitan/About';
import Navbar from '@/src/elements-khitan/Navbar';
import Popup from '@/src/elements-khitan/Popup';
import MessagesModal from '@/src/elements-khitan/MessageModal';
import QrPassModal, { type GuestPass } from '@/src/elements-mahara/QrPassModal';

type ActivePage = 'intro' | 'welcome' | 'menu' | 'galeri' | 'rsvp' | 'gift' | 'love-story' | 'date' | 'dresscode' | 'about';

const validPages: ActivePage[] = ['intro', 'welcome', 'menu', 'galeri', 'rsvp', 'gift', 'love-story', 'date', 'dresscode', 'about'];

const maharaJepang = {
  intro: "/assets/themes/mahara-jepang/intro.webp",
  btn: "/assets/themes/mahara-jepang/btn.webp",
  next: "/assets/themes/mahara-chinese/next.webp",
  welcome: "/assets/themes/mahara-jepang/welcome.webp",
  menu: "/assets/themes/mahara-jepang/bg.webp",
  gallery: "/assets/themes/mahara-jepang/gallery.webp",
  gift: "/assets/themes/mahara-jepang/gift.webp",
  loveStory: "/assets/themes/mahara-jepang/love-story.webp",
  about: "/assets/themes/mahara-jepang/about.webp",
  date: "/assets/themes/mahara-jepang/date.webp",
  dresscode: "/assets/themes/mahara-jepang/dresscode.webp",
  rsvp: "/assets/themes/mahara-jepang/rsvp.webp",
}

const maharaJepangV2 = {
  intro: "/assets/themes/mahara-jepangv2/intro.webp",
  btn: "/assets/themes/mahara-chinese/btn.webp",
  next: "/assets/themes/mahara-chinese/next.webp",
  welcome: "/assets/themes/mahara-jepangv2/welcome2.webp",
  menu: "/assets/themes/mahara-jepangv2/bg.webp",
  gallery: "/assets/themes/mahara-jepangv2/gallery.webp",
  gift: "/assets/themes/mahara-jepangv2/gift.webp",
  loveStory: "/assets/themes/mahara-jepangv2/love-story.webp",
  about: "/assets/themes/mahara-jepangv2/about.webp",
  date: "/assets/themes/mahara-jepangv2/date.webp",
  dresscode: "/assets/themes/mahara-jepangv2/dresscode.webp",
  rsvp: "/assets/themes/mahara-jepangv2/rsvp.webp",
}

const maharaKorea = {
  intro: "/assets/themes/mahara-korea/intro.webp",
  btn: "/assets/themes/mahara-chinese/btn.webp",
  next: "/assets/themes/mahara-chinese/next.webp",
  welcome: "/assets/themes/mahara-korea/welcome.webp",
  menu: "/assets/themes/mahara-korea/bg.webp",
  gallery: "/assets/themes/mahara-korea/galery.webp",
  gift: "/assets/themes/mahara-korea/gift.webp",
  loveStory: "/assets/themes/mahara-korea/love-story.webp",
  about: "/assets/themes/mahara-korea/about.webp",
  date: "/assets/themes/mahara-korea/date.webp",
  dresscode: "/assets/themes/mahara-korea/dresscode.webp",
  rsvp: "/assets/themes/mahara-korea/rsvp.webp",
}

const maharaJawa = {
  intro: "/assets/themes/mahara-jawa/intro.webp",
  btn: "/assets/themes/mahara-chinese/btn.webp",
  next: "/assets/themes/mahara-chinese/next.webp",
  welcome: "/assets/themes/mahara-jawa/welcome.webp",
  menu: "/assets/themes/mahara-jawa/bg.webp",
  gallery: "/assets/themes/mahara-jawa/gallery.webp",
  gift: "/assets/themes/mahara-jawa/gift.webp",
  loveStory: "/assets/themes/mahara-jawa/love-story.webp",
  about: "/assets/themes/mahara-jawa/about.webp",
  date: "/assets/themes/mahara-jawa/date.webp",
  dresscode: "/assets/themes/mahara-jawa/dresscode.webp",
  rsvp: "/assets/themes/mahara-jawa/rsvp.webp",
}

const maharaChinese = {
  intro: "/assets/themes/mahara-chinese/intro.webp",
  btn: "/assets/themes/mahara-chinese/btn.webp",
  next: "/assets/themes/mahara-chinese/next.webp",
  welcome: "/assets/themes/mahara-chinese/welcome.webp",
  menu: "/assets/themes/mahara-chinese/bg.webp",
  gallery: "/assets/themes/mahara-chinese/gallery.webp",
  gift: "/assets/themes/mahara-chinese/gift.webp",
  loveStory: "/assets/themes/mahara-chinese/love-story.webp",
  about: "/assets/themes/mahara-chinese/about.webp",
  date: "/assets/themes/mahara-chinese/date.webp",
  dresscode: "/assets/themes/mahara-chinese/dresscode.webp",
  rsvp: "/assets/themes/mahara-chinese/rsvp.webp",
}

const maharaBali = {
  intro: "/assets/themes/mahara-bali/intro.webp",
  btn: "/assets/themes/mahara-chinese/btn.webp",
  next: "/assets/themes/mahara-chinese/next.webp",
  welcome: "/assets/themes/mahara-bali/welcome.webp",
  menu: "/assets/themes/mahara-bali/bg.webp",
  gallery: "/assets/themes/mahara-bali/galery.webp",
  gift: "/assets/themes/mahara-bali/gift.webp",
  loveStory: "/assets/themes/mahara-bali/love-story.webp",
  about: "/assets/themes/mahara-bali/about.webp",
  date: "/assets/themes/mahara-bali/date.webp",
  dresscode: "/assets/themes/mahara-bali/dresscode.webp",
  rsvp: "/assets/themes/mahara-bali/rsvp.webp",
}

const maharaAceh = {
  intro: "/assets/themes/mahara-aceh/intro.webp",
  btn: "/assets/themes/mahara-chinese/btn.webp",
  next: "/assets/themes/mahara-chinese/next.webp",
  welcome: "/assets/themes/mahara-aceh/welcome.webp",
  menu: "/assets/themes/mahara-aceh/bg.webp",
  gallery: "/assets/themes/mahara-aceh/galery.webp",
  gift: "/assets/themes/mahara-aceh/gift.webp",
  loveStory: "/assets/themes/mahara-aceh/love-story.webp",
  about: "/assets/themes/mahara-aceh/about.webp",
  date: "/assets/themes/mahara-aceh/date.webp",
  dresscode: "/assets/themes/mahara-aceh/dresscode.webp",
  rsvp: "/assets/themes/mahara-aceh/rsvp.webp",
}

const forest = {
  intro: "/assets/themes/forest/intro.webp",
  btn: "/assets/themes/mahara-chinese/btn.webp",
  next: "/assets/themes/mahara-chinese/next.webp",
  welcome: "/assets/themes/forest/welcome.webp",
  menu: "/assets/themes/forest/bg.webp",
  gallery: "/assets/themes/forest/galery.webp",
  gift: "/assets/themes/forest/gift.webp",
  loveStory: "/assets/themes/forest/love-story.webp",
  about: "/assets/themes/forest/about.webp",
  date: "/assets/themes/forest/date.webp",
  dresscode: "/assets/themes/forest/dresscode.webp",
  rsvp: "/assets/themes/forest/rsvp.webp",
}

const khitanBoboboy = {
  intro: "/assets/themes/khitan-boboboy/intro.png",
  btn: "/assets/themes/mahara-chinese/btn.webp",
  next: "/assets/themes/mahara-chinese/next.webp",
  welcome: "/assets/themes/khitan-boboboy/welcome.png",
  menu: "/assets/themes/khitan-boboboy/bg.png",
  gallery: "/assets/themes/khitan-boboboy/gallery.png",
  gift: "/assets/themes/khitan-boboboy/gift.png",
  loveStory: "/assets/themes/khitan-boboboy/love-story.png",
  about: "/assets/themes/khitan-boboboy/about.png",
  date: "/assets/themes/khitan-boboboy/date.png",
  dresscode: "/assets/themes/khitan-boboboy/dresscode.png",
  rsvp: "/assets/themes/khitan-boboboy/rsvp.png",
}

const listFotoGallery = [
  "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=600",
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=600",
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=600",
  "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?q=80&w=600"
];

const themeColors: Record<string, { warnaBg: string; warnaBorder: string }> = {
  'mahara-japan': { warnaBg: '#f5b3be', warnaBorder: '#fb8a9c' },
  'mahara-japan-v2': { warnaBg: '#cbc157', warnaBorder: '#514716' },
  'mahara-bali': { warnaBg: '#cbc157', warnaBorder: '#514716' },
  'mahara-jawa': { warnaBg: '#e1b87e', warnaBorder: '#603310' },
  'mahara-chinese': { warnaBg: '#fa8c84', warnaBorder: '#9e332b' },
  'mahara-korea': { warnaBg: '#eeb4b3', warnaBorder: '#d9848a' },
  'forest': { warnaBg: '#cbc157', warnaBorder: '#514716' },
  'khitan-boboboy': { warnaBg: '#4483a8', warnaBorder: '#333f65' },
};

const ceritaKita = [
  {
    title: "AGUSTUS 2019 – AWAL YANG TAK DISANGKA",
    description: "Tanpa pernah direncanakan, langkah kami dipertemukan di ruang kelas..."
  },
  {
    title: "DESEMBER 2021 – BERBAGI KOMITMEN",
    description: "Setelah melewati ratusan obrolan dan menyelaraskan visi masa depan..."
  },
  {
    title: "MEI 2026 – LANGKAH MENUJU PELAMINAN",
    description: "Hari yang dinanti akhirnya tiba. Kami sepakat untuk mengikat janji suci..."
  }
];

const Page = () => {
  const params = useParams();
  const slugParam = params?.slug;

  // Expected URL pattern: /themes/[tema]/[slug-mempelai]/[nama-tamu]
  const temaUrl = Array.isArray(slugParam) ? slugParam[0] : (slugParam as string);
  const slug = Array.isArray(slugParam) && slugParam.length > 1 ? slugParam[1] : '';
  const rawGuestName = Array.isArray(slugParam) && slugParam.length > 2 ? slugParam.slice(2).join(' ') : 'Tamu Undangan';
  const guestName = decodeURIComponent(rawGuestName);

  const [dataUndangan, setDataUndangan] = useState<any>(null);
  const [guestPass, setGuestPass] = useState<GuestPass | null>(null);
  const [rsvps, setRsvps] = useState<any[]>([]);
  const [currentRsvpIndex, setCurrentRsvpIndex] = useState(0);

  const fetchRsvps = useCallback(() => {
    if (slug) {
      api.getRsvpsBySlug(slug).then((res: any) => {
        setRsvps(res.data?.data || []);
        setCurrentRsvpIndex(0); // Show newest message immediately
      }).catch((err: any) => {
        console.error("Gagal mengambil data RSVP:", err);
      });
    }
  }, [slug]);

  useEffect(() => {
    if (slug) {
      api.getUndanganBySlug(slug, guestName).then((res: any) => {
        setDataUndangan(res.data?.data || res.data);
        setGuestPass(res.data?.guest_pass || null);
      }).catch((err: any) => {
        console.error("Gagal get undangan", err);
      });

      fetchRsvps();
    }
  }, [slug, guestName, fetchRsvps]);

  useEffect(() => {
    if (rsvps.length > 0) {
      const interval = setInterval(() => {
        setCurrentRsvpIndex((prev) => (prev + 1) % rsvps.length);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [rsvps.length]);

  const imgIconMap: Record<string, typeof maharaJepangV2> = {
    'mahara-japan': maharaJepang,
    'mahara-japan-v2': maharaJepangV2,
    'mahara-bali': maharaBali,
    'mahara-jawa': maharaJawa,
    'mahara-aceh': maharaAceh,
    'mahara-chinese': maharaChinese,
    'mahara-korea': maharaKorea,
    'forest': forest,
    'khitan-boboboy': khitanBoboboy,
  };

  const currentTheme = dataUndangan?.tema || temaUrl || 'mahara-japan-v2';
  const imgIcon = imgIconMap[currentTheme] || maharaJepangV2;
  const { warnaBg, warnaBorder } = themeColors[currentTheme] || themeColors['mahara-japan-v2'];

  const [activePage, setActivePage] = useState<ActivePage>('intro');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLightOn, setIsLightOn] = useState(false);
  const [showLightTooltip, setShowLightTooltip] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [isPromptVisible, setIsPromptVisible] = useState(true);
  const [isGaleriOpen, setIsGaleriOpen] = useState(false);
  const [isGiftOpen, setIsGiftOpen] = useState(false);
  const [isLoveStoryOpen, setIsLoveStoryOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [isDresscodeOpen, setIsDresscodeOpen] = useState(false);
  const [isRsvpOpen, setIsRsvpOpen] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [openedFromPopup, setOpenedFromPopup] = useState(false);

  const playMusic = useCallback(() => {
    if (!audioRef.current) {
      const audioUrl = dataUndangan?.musik || '/assets/audio/blue.mp3';
      audioRef.current = new Audio(audioUrl);
      audioRef.current.loop = true;
    }
    audioRef.current.play().then(() => {
      setIsPlaying(true);
    }).catch(() => { });
  }, [dataUndangan]);

  const toggleMusic = useCallback(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => { });
      }
    }
  }, [isPlaying]);

  // Read hash on initial load
  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash && validPages.includes(hash as ActivePage)) {
      setActivePage(hash as ActivePage);
    }
  }, []);

  // Listen for browser back/forward
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && validPages.includes(hash as ActivePage)) {
        setActivePage(hash as ActivePage);
      } else {
        setActivePage('intro');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = useCallback((page: ActivePage) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setActivePage(page);
      // Update URL hash
      if (page === 'intro') {
        window.history.pushState(null, '', window.location.pathname);
      } else {
        window.history.pushState(null, '', `#${page}`);
      }
      setIsTransitioning(false);
    }, 300);
  }, []);

  const sectionPages: Record<string, ReactNode> = {
    // 'galeri': <Galeri isOpen={false} onClose={() => {}} />,
    // 'rsvp': <Rsvp isOpen={false} onClose={() => {}} />,
    // 'gift': <Gift isOpen={false} onClose={() => {}} />,
    // 'love-story': <LoveStory isOpen={false} onClose={() => {}} />,
    // 'date': <Date isOpen={false} onClose={() => {}} />,
    // 'dresscode': <Dresscode isOpen={false} onClose={() => {}} />,
    // 'about': <About isOpen={false} onClose={() => {}} />,
  };

  const sectionLabels: Record<string, string> = {
    'galeri': 'Gallery',
    'rsvp': 'RSVP',
    'gift': 'Gift',
    'love-story': 'Love Story',
    'date': 'Date & Venue',
    'dresscode': 'Dresscode',
    'about': 'About Us',
  };

  const isSectionPage = activePage !== 'intro' && activePage !== 'welcome' && activePage !== 'menu';

  const galeriData = dataUndangan?.galeri || dataUndangan?.galeri_url || listFotoGallery;

  let parsedLoveStories = ceritaKita;
  try {
    if (dataUndangan?.love_stories) {
      if (typeof dataUndangan.love_stories === 'string') {
        const temp = JSON.parse(dataUndangan.love_stories);
        parsedLoveStories = temp.map((t: any) => ({ title: t.judul, description: t.cerita }));
      } else {
        parsedLoveStories = dataUndangan.love_stories.map((t: any) => ({ title: t.judul, description: t.cerita }));
      }
    }
  } catch (e) { }

  let parsedDresscode: any[] = [];
  try {
    if (dataUndangan?.dresscodes) {
      if (typeof dataUndangan.dresscodes === 'string') {
        parsedDresscode = JSON.parse(dataUndangan.dresscodes);
      } else {
        parsedDresscode = dataUndangan.dresscodes;
      }
    }
  } catch (e) { }

  const akadDate = dataUndangan?.tanggal_akad
    ? new window.Date(dataUndangan.tanggal_akad).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : "Kamis, 31 Desember 2026";
  const akadTime = dataUndangan?.jam_mulai_akad
    ? (dataUndangan.jam_mulai_akad + " - " + (dataUndangan.jam_selesai_akad || "Selesai"))
    : "02:00 PM - 04:00 PM";

  const resepsiDate = dataUndangan?.tanggal_resepsi
    ? new window.Date(dataUndangan.tanggal_resepsi).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : "Minggu, 03 Januari 2027";
  const resepsiTime = dataUndangan?.jam_mulai_resepsi
    ? (dataUndangan.jam_mulai_resepsi + " - " + (dataUndangan.jam_selesai_resepsi || "Selesai"))
    : "10:00 AM - 01:00 PM";

  return (
    <div className='w-full max-w-[380px] h-[100dvh] mx-auto relative bg-[#E6F9FA] overflow-hidden'>

      {/* INTRO SCREEN */}
      {activePage === 'intro' && (
        <div
          className={`absolute overflow-hidden inset-0 z-10 transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}
        >
          <Image src={imgIcon.intro} alt="bg-game" width={380} height={800} className='h-full relative' />
          <div className='font-angin-senja absolute top-[33%] text-center left-0 right-0 text-[#6b2e1d]'>
            <p className='text-center text-4xl'>Walimatul Khitan</p>
            <p className='text-center text-6xl'>{dataUndangan?.nama_panggilan_pria || 'Cowok'}</p>
          </div>
          <div className='absolute bottom-20 left-0 right-0 text-center flex justify-center'>
            <Image
              src={imgIcon.btn}
              alt="Open Invitation"
              width={150}
              height={50}
              id='button-start'
              className='hover:scale-90 cursor-pointer transition-transform duration-200'
              onClick={() => { playMusic(); navigateTo('welcome'); }}
            />
          </div>
        </div>
      )}

      {/* WELCOME SCREEN */}
      {activePage === 'welcome' && (
        <div
          className={`absolute overflow-hidden inset-0 z-10 transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}
        >
          <Image src={imgIcon.menu} alt="bg-game" width={380} height={800} className='h-full relative' />
          <div className='w-full h-full bg-black/50 absolute top-0 left-0 right-0 z-10'></div>
          <div className='absolute bottom-0 -left-5 right-0 text-center flex justify-center z-99'>
            <div className='relative w-full'>
              <Image
                src={imgIcon.welcome}
                alt="Open Invitation"
                width={350}
                height={50}
                id='button-start'
                className='cursor-pointer transition-transform duration-200 w-full'
                onClick={() => { playMusic(); navigateTo('menu'); }}
              />
              <div className='absolute bottom-[40%] left-2 right-0 text-center text-[#6b2e1d] z-999 pointer-events-none'>
                <p className='text-center text-[10px]'>Kepada Yth</p>
                <p className='font-angin-senja text-center text-4xl px-4 line-clamp-2'>{guestName}</p>
              </div>
            </div>
          </div>
          <div className='absolute animate-custom-pulse bottom-15 -left-5 right-0 text-center flex justify-center z-999'>
            <Image
              src={imgIcon.next}
              alt="Open Invitation"
              width={150}
              height={50}
              id='button-start'
              className='cursor-pointer transition-transform duration-200'
              onClick={() => { playMusic(); navigateTo('menu'); }}
            />
          </div>
        </div>
      )}

      {/* MENU SCREEN */}
      {activePage === 'menu' && (
        <div
          className={`absolute inset-0 z-10 transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'} ${!isLightOn ? 'bg-black' : ''}`}
        >
          <Image src={imgIcon.menu} alt="bg-game" width={380} height={800} className={`h-full relative transition-[filter] duration-500 ${!isLightOn ? 'brightness-50' : 'brightness-100'}`} />
          <div onClick={() => setIsModalOpen(true)} className='w-[40px] h-[40px] z-99 rounded-lg border-2 absolute left-3 top-3 flex items-center justify-center cursor-pointer hover:scale-95 transition-transform' style={{ backgroundColor: warnaBg, borderColor: warnaBorder }}>
            <div className='w-[80%] h-[80%] rounded-xl bg-white border flex items-center justify-center' style={{ borderColor: warnaBorder }}>
              <CircleAlert size={18} style={{ color: warnaBorder }} />
            </div>
          </div>
          {guestPass && (
            <div
              id="guest-qr-pass"
              onClick={() => { setOpenedFromPopup(false); setIsQrOpen(true); }}
              className='h-[40px] px-1.5 z-99 rounded-lg border-2 absolute left-16 top-3 flex items-center justify-center cursor-pointer hover:scale-95 transition-transform'
              style={{ backgroundColor: warnaBg, borderColor: warnaBorder }}
              title="Buka QR Check-in"
            >
              <div className='h-[80%] px-2.5 rounded-xl bg-white border flex items-center justify-center gap-1.5' style={{ borderColor: warnaBorder, color: warnaBorder }}>
                <QrCode size={15} />
                <span className='text-[11px] font-bold tracking-wide'>QR</span>
              </div>
            </div>
          )}
          <div
            className='w-[40px] h-[40px] z-99 rounded-lg border-2 absolute right-3 top-3 flex items-center justify-center cursor-pointer hover:scale-95 transition-transform'
            onClick={toggleMusic}
            style={{ backgroundColor: warnaBg, borderColor: warnaBorder }}
          >
            <div className='w-[80%] h-[80%] rounded-xl bg-white border flex items-center justify-center' style={{ borderColor: warnaBorder, color: warnaBorder }}>
              {isPlaying ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </div>
          </div>
          <div
            className='w-[40px] h-[40px] z-99 rounded-lg border-2 absolute right-3 top-16 flex items-center justify-center cursor-pointer hover:scale-95 transition-transform'
            onClick={() => {
              setIsLightOn(!isLightOn);
              setShowLightTooltip(false);
            }}
            style={{ backgroundColor: warnaBg, borderColor: warnaBorder }}
          >
            <div className='w-[80%] h-[80%] rounded-xl bg-white border flex items-center justify-center' style={{ borderColor: warnaBorder, color: warnaBorder }}>
              {isLightOn ? <LightbulbOff size={18} /> : <Lightbulb size={18} />}
            </div>
          </div>

          {showLightTooltip && (
            <div
              className="w-[200px] h-[92px] z-50 rounded-lg border-2 py-2 absolute right-16 top-3 cursor-pointer hover:scale-95 transition-transform"
              onClick={() => {
                setIsLightOn(!isLightOn);
                setShowLightTooltip(false);
              }}
              style={{
                backgroundColor: warnaBg,
                borderColor: warnaBorder,
              }}
            >
              {/* Border panah */}
              <div
                className="absolute -right-[12px] bottom-[10px]"
                style={{
                  width: 0,
                  height: 0,
                  borderTop: "9px solid transparent",
                  borderBottom: "9px solid transparent",
                  borderLeft: `12px solid ${warnaBorder}`,
                }}
              />

              {/* Isi panah */}
              <div
                className="absolute -right-[9px] bottom-[11px]"
                style={{
                  width: 0,
                  height: 0,
                  borderTop: "8px solid transparent",
                  borderBottom: "8px solid transparent",
                  borderLeft: `10px solid ${warnaBg}`,
                }}
              />

              <p className="text-white text-xs px-2 font-semibold mb-1">
                Efek Cahaya
              </p>
              <p className="text-white text-[11px] px-2 mb-1">
                Klik tombol ini untuk mematikan atau menyalakan efek cahaya
              </p>
              <p className="text-white text-[10px] px-2 underline">
                Klik disini untuk menutup
              </p>
            </div>
          )}

          {isPromptVisible && (
            <div className='w-[200px] min-h-[100px] z-99 rounded-lg bg-white border-2 absolute left-3 bottom-16 flex items-center justify-center p-1' style={{ borderColor: warnaBorder }}><div className='w-full h-full rounded-lg border-dashed bg-white border p-2 text-xs flex flex-col justify-between' style={{ borderColor: warnaBorder, color: warnaBorder }}>
              {rsvps.length === 0 ? (
                <p>Silahkan konfirmasi kehadiran dan berikan ucapan terbaik untuk kami.</p>
              ) : (
                <div className="flex flex-col mb-1 overflow-hidden" style={{ minHeight: '40px' }}>
                  <span className="font-bold truncate">{rsvps[currentRsvpIndex]?.nama}</span>
                  <span className="italic line-clamp-2">"{rsvps[currentRsvpIndex]?.pesan || 'Hadir'}"</span>
                </div>
              )}
              <span onClick={() => setIsRsvpOpen(true)} className='cursor-pointer w-full block py-1 mt-auto text-center rounded-full border text-white font-semibold' style={{ backgroundColor: warnaBg, borderColor: warnaBorder }}>Konfirmasi Kehadiran</span>
            </div>
            </div>
          )}
          <div onClick={() => setIsMessageModalOpen(true)} className='cursor-pointer w-[40px] h-[40px] z-99 rounded-lg border-2 absolute left-3 bottom-3 flex items-center justify-center' style={{ backgroundColor: warnaBg, borderColor: warnaBorder, color: warnaBorder }}><div className='w-[80%] h-[80%] flex justify-center items-center rounded-xl bg-white border' style={{ borderColor: warnaBorder }}>{isMessageModalOpen ? <MessageSquare size={18} /> : <MessageSquareDashed size={18} />}</div></div>
          <div onClick={() => setIsPromptVisible(!isPromptVisible)} className='w-[148px] h-[40px] z-99 rounded-lg cursor-pointer border-2 absolute left-16 bottom-3 flex items-center justify-center transition-all hover:scale-95' style={{ backgroundColor: warnaBg, borderColor: warnaBorder }}><div className='w-[90%] h-[80%] flex items-center justify-center rounded-xl bg-white border' style={{ borderColor: warnaBorder }}>
            <p className='text-xs text-center' style={{ color: warnaBorder }}>{isPromptVisible ? 'Sembunyikan Ucapan' : 'Tampilkan Ucapan'}</p>
          </div>
          </div>

          <div id='gallery' className={`w-[75px] h-[75px] absolute left-[60px] top-[20%] flex items-center justify-center ${!isLightOn ? 'filter drop-shadow-[0_0_10px_rgba(51,213,208,1)]' : ''} animate-custom-pulse cursor-pointer`} onClick={() => { setOpenedFromPopup(false); setIsGaleriOpen(true); }}>
            <Image
              src={imgIcon.gallery}
              alt='Gallery'
              width={75}
              height={75}
              className="object-contain" // Memastikan gambar tidak terpotong
            />
          </div>
          <div id='gift' className={`w-[90px] h-[90px] absolute right-[7px] bottom-[20px] flex items-center justify-center ${!isLightOn ? 'filter drop-shadow-[0_0_10px_rgba(51,213,208,1)]' : ''} animate-custom-pulse [animation-delay:200ms] cursor-pointer`} onClick={() => { setOpenedFromPopup(false); setIsGiftOpen(true); }}>
            <Image src={imgIcon.gift} alt='Date & Venue' width={90} height={90} />
          </div>

          {/* <div id='love-story' className={`w-[40px] h-[40px] absolute right-[3px] bottom-[43%] flex items-center justify-center ${!isLightOn ? 'filter drop-shadow-[0_0_10px_rgba(51,213,208,1)]' : ''} animate-custom-pulse-center cursor-pointer`} onClick={() => { setOpenedFromPopup(false); setIsLoveStoryOpen(true); }}>
            <Image src={imgIcon.loveStory} alt='Love Story' width={40} height={40} />
          </div> */}
          <div id='about-us' className={`w-[100px] h-[100px] absolute left-[180px] bottom-[40%] flex items-center justify-center ${!isLightOn ? 'filter drop-shadow-[0_0_10px_rgba(51,213,208,1)]' : ''} animate-custom-pulse-center [animation-delay:400ms] cursor-pointer`} onClick={() => { setOpenedFromPopup(false); setIsAboutOpen(true); }}>
            <Image src={imgIcon.about} alt='About Us' width={150} height={150} />
          </div>

          <div id='date-venue' className={`w-[80px] h-[80px] absolute right-[80px] top-[25%] flex items-center justify-center ${!isLightOn ? 'filter drop-shadow-[0_0_10px_rgba(51,213,208,1)]' : ''} animate-custom-pulse [animation-delay:300ms] cursor-pointer`} onClick={() => { setOpenedFromPopup(false); setIsDateOpen(true); }}>
            <Image src={imgIcon.date} alt='Date & Venue' width={80} height={80} />
          </div>
          {/* <div id='dresscode' className={`w-[95px] h-[95px] absolute right-[70px] top-[20%] flex items-center justify-center ${!isLightOn ? 'filter drop-shadow-[0_0_10px_rgba(51,213,208,1)]' : ''} animate-custom-pulse [animation-delay:500ms] cursor-pointer`} onClick={() => { setOpenedFromPopup(false); setIsDresscodeOpen(true); }}>
            <Image src={imgIcon.dresscode} alt='Dresscode' width={95} height={95} />
          </div> */}
          <div id='rsvp' className={`w-[80px] h-[80px] absolute right-[15px] bottom-[35%] flex items-center justify-center ${!isLightOn ? 'filter drop-shadow-[0_0_10px_rgba(51,213,208,1)]' : ''} animate-custom-pulse-center [animation-delay:150ms] cursor-pointer`} onClick={() => { setOpenedFromPopup(false); setIsRsvpOpen(true); }}>
            <Image src={imgIcon.rsvp} alt='RSVP' width={170} height={170} />
          </div>
        </div>
      )}

      {/* SECTION PAGES */}
      {isSectionPage && (
        <div
          className={`absolute inset-0 z-20 transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}
        >
          <Navbar title={sectionLabels[activePage] || 'Back'} />

          {/* Section content - add top padding for navbar */}
          <div className='pt-20'>
            {sectionPages[activePage]}
          </div>
        </div>
      )}

      <Popup
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        warnaBg={warnaBg}
        warnaBorder={warnaBorder}
        imgIcon={imgIcon}
        onMenuClick={(id) => {
          setOpenedFromPopup(true);
          if (id === 'about') setIsAboutOpen(true);
          if (id === 'dresscode') setIsDresscodeOpen(true);
          if (id === 'lovestory') setIsLoveStoryOpen(true);
          if (id === 'gallery') setIsGaleriOpen(true);
          if (id === 'gift') setIsGiftOpen(true);
          if (id === 'date') setIsDateOpen(true);
          if (id === 'rsvp') setIsRsvpOpen(true);
          setIsModalOpen(false);
        }}
      />
      <MessagesModal
        isOpen={isMessageModalOpen}
        onClose={() => setIsMessageModalOpen(false)}
        slug={slug}
        warnaBg={warnaBg}
        warnaBorder={warnaBorder}
      />
      <Galeri
        isOpen={isGaleriOpen}
        onClose={() => { setIsGaleriOpen(false); if (openedFromPopup) setIsModalOpen(true); }}
        fotoGallery={galeriData}
        warnaBg={warnaBg}
        warnaBorder={warnaBorder}
      />
      <Gift
        isOpen={isGiftOpen}
        onClose={() => { setIsGiftOpen(false); if (openedFromPopup) setIsModalOpen(true); }}
        icon={imgIcon.gift}
        warnaBg={warnaBg}
        warnaBorder={warnaBorder}
        rekeningPria={{ bank: dataUndangan?.nama_bank_pria || '', no: dataUndangan?.nomor_rekening_pria || '', atasNama: dataUndangan?.atas_nama_pria || '' }}
        rekeningWanita={{ bank: dataUndangan?.nama_bank_wanita || '', no: dataUndangan?.nomor_rekening_wanita || '', atasNama: dataUndangan?.atas_nama_wanita || '' }}
        qrCode={dataUndangan?.qr_code_url || dataUndangan?.qr_code || ''}
      />
      <About
        isOpen={isAboutOpen}
        onClose={() => { setIsAboutOpen(false); if (openedFromPopup) setIsModalOpen(true); }}
        fotoWanita={dataUndangan?.foto_wanita || dataUndangan?.foto_wanita_url || "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=600&auto=format&fit=crop"}
        fotoPria={dataUndangan?.foto_pria || dataUndangan?.foto_pria_url || "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=600&auto=format&fit=crop"}
        namaWanita={dataUndangan?.nama_lengkap_wanita || "Elina Clarissa"}
        namaPria={dataUndangan?.nama_lengkap_pria || "Adelio Nugroho"}
        ayahWanita={dataUndangan?.nama_ayah_wanita || "Reynaldi"}
        ibuWanita={dataUndangan?.nama_ibu_wanita || "Cantika"}
        ayahPria={dataUndangan?.nama_ayah_pria || "Budi Sentosa"}
        ibuPria={dataUndangan?.nama_ibu_pria || "Siti Amanah"}
        instagramWanita={dataUndangan?.instagram_wanita || "elinaclarissa"}
        instagramPria={dataUndangan?.instagram_pria || "adelionugroho"}
        warnaBg={warnaBg} warnaBorder={warnaBorder}
      />
      <Date
        isOpen={isDateOpen}
        onClose={() => { setIsDateOpen(false); if (openedFromPopup) setIsModalOpen(true); }}
        tanggal={akadDate}
        waktu={akadTime}
        tanggalResepsi={resepsiDate}
        waktuResepsi={resepsiTime}
        namaTempat="Lokasi Pernikahan"
        alamatTempat={dataUndangan?.alamat_akad || "Jl. Taman Wijaya Kusuma, Pasar Baru..."}
        alamatResepsi={dataUndangan?.alamat_resepsi || "Jl. Taman Wijaya Kusuma, Gedung Serbaguna..."}
        fotoTempat="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=600&auto=format&fit=crop"
        googleMaps={dataUndangan?.link_google_maps || "https://maps.google.com/..."}
        googleMapsResepsi={dataUndangan?.link_google_maps_resepsi || ""}
        warnaBg={warnaBg}
        warnaBorder={warnaBorder}
      />
      <Dresscode
        isOpen={isDresscodeOpen}
        onClose={() => { setIsDresscodeOpen(false); if (openedFromPopup) setIsModalOpen(true); }}
        icon={imgIcon.dresscode}
        warnaBg={warnaBg}
        warnaBorder={warnaBorder}
        dresscodes={parsedDresscode}
      />
      <LoveStory
        isOpen={isLoveStoryOpen}
        onClose={() => { setIsLoveStoryOpen(false); if (openedFromPopup) setIsModalOpen(true); }}
        stories={parsedLoveStories}
        warnaBg={warnaBg}
        warnaBorder={warnaBorder}
      />
      <Rsvp
        isOpen={isRsvpOpen}
        onClose={() => { setIsRsvpOpen(false); if (openedFromPopup) setIsModalOpen(true); }}
        icon={imgIcon.rsvp}
        warnaBg={warnaBg}
        warnaBorder={warnaBorder}
        slug={slug}
        guestName={guestName}
        onRsvpSubmitted={fetchRsvps}
      />
      <QrPassModal
        isOpen={isQrOpen}
        onClose={() => { setIsQrOpen(false); if (openedFromPopup) setIsModalOpen(true); }}
        guestPass={guestPass}
        warnaBg={warnaBg}
        warnaBorder={warnaBorder}
      />
    </div>
  )
}

export default Page