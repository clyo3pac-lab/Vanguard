import React, { useState, useEffect, useRef } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Link, 
  useLocation 
} from 'react-router-dom';
import { 
  ShoppingBag, 
  MapPin, 
  History, 
  Mail, 
  User, 
  Menu, 
  X, 
  ArrowRight,
  Truck,
  Package,
  Instagram,
  Twitter,
  Facebook,
  Search,
  MessageCircle,
  ExternalLink,
  Play,
  Volume2,
  Heart,
  Share2,
  Plus,
  Upload,
  Eye,
  EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db } from './firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, onSnapshot, increment, deleteDoc, addDoc, updateDoc } from 'firebase/firestore';
import { Product, Store, UserProfile } from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const WhatsAppButton = () => (
  <motion.a
    href="https://wa.me/351912345678" // Replace with real number
    target="_blank"
    rel="noopener noreferrer"
    initial={{ scale: 0, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    whileHover={{ scale: 1.1 }}
    className="fixed bottom-8 left-8 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-2xl flex items-center justify-center group"
  >
    <MessageCircle size={28} />
    <span className="max-w-0 overflow-hidden group-hover:max-w-xs group-hover:ml-2 transition-all duration-300 font-bold whitespace-nowrap">
      Falar com Atendente
    </span>
  </motion.a>
);

const CustomContextMenu = () => {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      setPosition({ x: e.pageX, y: e.pageY });
      setVisible(true);
    };

    const handleClick = () => setVisible(false);

    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('click', handleClick);
    };
  }, []);

  if (!visible) return null;

  const socialLinks = [
    { name: 'Instagram', icon: Instagram, url: 'https://instagram.com' },
    { name: 'Twitter', icon: Twitter, url: 'https://twitter.com' },
    { name: 'Facebook', icon: Facebook, url: 'https://facebook.com' },
  ];

  return (
    <div 
      className="fixed z-[100] bg-white border border-black/10 shadow-2xl rounded-xl py-2 w-48 overflow-hidden"
      style={{ top: position.y, left: position.x }}
    >
      <div className="px-4 py-2 text-[10px] uppercase tracking-widest text-black/30 font-bold border-b border-black/5 mb-1">
        Redes Sociais
      </div>
      {socialLinks.map((social) => (
        <a
          key={social.name}
          href={social.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center px-4 py-2 text-sm text-black/70 hover:bg-black hover:text-white transition-colors"
        >
          <social.icon size={16} className="mr-3" />
          {social.name}
          <ExternalLink size={12} className="ml-auto opacity-30" />
        </a>
      ))}
    </div>
  );
};

const Navbar = ({ user }: { user: UserProfile | null }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'Marketplace', path: '/marketplace', icon: ShoppingBag },
    { name: 'Próximos Lançamentos', path: '/launches', icon: Package },
    { name: 'Nossas Lojas', path: '/stores', icon: MapPin },
    { name: 'Nossa História', path: '/history', icon: History },
  ];

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-black/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="text-2xl font-bold tracking-tighter text-black">
            VANGUARDA
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex space-x-8 items-center">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-black",
                  location.pathname === link.path ? "text-black" : "text-black/50"
                )}
              >
                {link.name}
              </Link>
            ))}
            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-xs font-mono bg-black text-white px-2 py-1 rounded">
                  {user.displayName.split(' ')[0]}
                </span>
                <button 
                  onClick={() => signOut(auth)}
                  className="text-xs text-black/50 hover:text-black"
                >
                  Sair
                </button>
              </div>
            ) : (
              <button 
                onClick={() => signInWithPopup(auth, new GoogleAuthProvider())}
                className="bg-black text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-black/90 transition-all"
              >
                Entrar
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-white border-b border-black/5 px-4 pt-2 pb-6 space-y-4"
          >
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className="block text-lg font-medium text-black/70 hover:text-black"
              >
                {link.name}
              </Link>
            ))}
            {!user && (
              <button 
                onClick={() => signInWithPopup(auth, new GoogleAuthProvider())}
                className="w-full bg-black text-white py-3 rounded-xl font-medium"
              >
                Entrar com Google
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Footer = () => (
  <footer className="bg-white border-t border-black/5 py-12">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="col-span-1 md:col-span-2">
          <h3 className="text-xl font-bold tracking-tighter mb-4">VANGUARDA</h3>
          <p className="text-black/50 text-sm max-w-xs">
            Redefinindo o estilo urbano com qualidade premium e consciência local. 
            Entrega gratuita ao domicílio em todo o país.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-bold uppercase tracking-widest mb-4">Comunidade</h4>
          <div className="flex space-x-4">
            <Instagram size={20} className="text-black/50 hover:text-black cursor-pointer" />
            <Twitter size={20} className="text-black/50 hover:text-black cursor-pointer" />
            <Facebook size={20} className="text-black/50 hover:text-black cursor-pointer" />
          </div>
        </div>
        <div>
          <h4 className="text-sm font-bold uppercase tracking-widest mb-4">Newsletter</h4>
          <div className="flex">
            <input 
              type="email" 
              placeholder="Seu email" 
              className="bg-black/5 border-none rounded-l-lg px-4 py-2 text-sm focus:ring-1 focus:ring-black w-full"
            />
            <button className="bg-black text-white px-4 py-2 rounded-r-lg">
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
      <div className="mt-12 pt-8 border-t border-black/5 flex flex-col md:row justify-between items-center text-xs text-black/30">
        <p>© 2026 Vanguarda Marketplace. Todos os direitos reservados.</p>
        <div className="flex space-x-4 mt-4 md:mt-0">
          <span>Privacidade</span>
          <span>Termos</span>
        </div>
      </div>
    </div>
  </footer>
);

// --- Pages ---

const Home = () => (
  <div className="pt-16">
    {/* Hero Section */}
    <section className="relative h-[80vh] flex items-center justify-center overflow-hidden bg-stone-100">
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=2070" 
          alt="Hero" 
          className="w-full h-full object-cover opacity-60 mix-blend-multiply"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="relative z-10 text-center px-4">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-6xl md:text-8xl font-bold tracking-tighter text-black mb-6"
        >
          ESSÊNCIA URBANA
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-lg md:text-xl text-black/70 mb-8 max-w-2xl mx-auto"
        >
          Descubra a nova coleção Vanguarda. Estilo, conforto e exclusividade 
          com frete gratuito para todo o país.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row justify-center gap-4"
        >
          <Link to="/marketplace" className="bg-black text-white px-8 py-4 rounded-full font-bold hover:scale-105 transition-transform">
            Ver Marketplace
          </Link>
          <Link to="/launches" className="bg-white text-black border border-black/10 px-8 py-4 rounded-full font-bold hover:bg-black/5 transition-all">
            Futuros Lançamentos
          </Link>
        </motion.div>
      </div>
    </section>

    {/* Features */}
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mb-6">
            <Truck className="text-black" />
          </div>
          <h3 className="text-xl font-bold mb-2">Frete Gratuito</h3>
          <p className="text-black/50">Entrega ao domicílio sem custos adicionais em todas as encomendas.</p>
        </div>
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mb-6">
            <MapPin className="text-black" />
          </div>
          <h3 className="text-xl font-bold mb-2">Lojas Locais</h3>
          <p className="text-black/50">Visite nossos espaços físicos e experimente a qualidade Vanguarda.</p>
        </div>
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mb-6">
            <Package className="text-black" />
          </div>
          <h3 className="text-xl font-bold mb-2">Edições Limitadas</h3>
          <p className="text-black/50">Peças exclusivas com tiragem limitada para quem busca originalidade.</p>
        </div>
      </div>
    </section>
  </div>
);

const ProductCard = ({ product, user }: { product: Product, user: UserProfile | null }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (user) {
      const likeId = `${user.uid}_${product.id}`;
      const unsubscribe = onSnapshot(doc(db, 'likes', likeId), (doc) => {
        setIsLiked(doc.exists());
      });
      return () => unsubscribe();
    }
  }, [user, product.id]);

  useEffect(() => {
    if (isHovered && videoRef.current) {
      videoRef.current.play().catch(() => {});
    } else if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [isHovered]);

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      signInWithPopup(auth, new GoogleAuthProvider());
      return;
    }

    const likeId = `${user.uid}_${product.id}`;
    const likeRef = doc(db, 'likes', likeId);
    const productRef = doc(db, 'products', product.id);

    try {
      if (isLiked) {
        await deleteDoc(likeRef);
        await updateDoc(productRef, { likesCount: increment(-1) });
      } else {
        await setDoc(likeRef, {
          userId: user.uid,
          productId: product.id,
          createdAt: new Date().toISOString()
        });
        await updateDoc(productRef, { likesCount: increment(1) });
      }
    } catch (error) {
      console.error("Error updating like:", error);
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const shareData = {
      title: `Vanguarda - ${product.name}`,
      text: product.description,
      url: `${window.location.origin}/marketplace?product=${product.id}`
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.url);
        alert('Link copiado para a área de transferência!');
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  const toggleLikesVisibility = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAdmin) return;
    const productRef = doc(db, 'products', product.id);
    await updateDoc(productRef, { showLikes: !product.showLikes });
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group"
    >
      <div className="aspect-[3/4] overflow-hidden bg-stone-100 rounded-2xl mb-4 relative">
        {product.videoUrl && isHovered ? (
          <video
            ref={videoRef}
            src={product.videoUrl}
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <img 
            src={product.images[0]} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
        )}
        
        {product.videoUrl && !isHovered && (
          <div className="absolute top-4 right-4 bg-white/50 backdrop-blur-md p-2 rounded-full">
            <Play size={12} className="text-black" fill="currentColor" />
          </div>
        )}

        <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
          <button 
            onClick={handleLike}
            className={cn(
              "p-2 rounded-full backdrop-blur-md transition-all",
              isLiked ? "bg-red-500 text-white" : "bg-white/50 text-black hover:bg-white"
            )}
          >
            <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
          </button>
          
          <button 
            onClick={handleShare}
            className="p-2 rounded-full bg-white/50 text-black backdrop-blur-md hover:bg-white transition-all"
          >
            <Share2 size={18} />
          </button>

          {isAdmin && (
            <button 
              onClick={toggleLikesVisibility}
              className={cn(
                "p-2 rounded-full backdrop-blur-md transition-all",
                product.showLikes ? "bg-emerald-500 text-white" : "bg-stone-500 text-white"
              )}
              title={product.showLikes ? "Curtidas visíveis" : "Curtidas ocultas"}
            >
              {product.showLikes ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button className="w-full bg-black text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center shadow-2xl">
            <ShoppingBag size={16} className="mr-2" />
            Encomendar Agora
          </button>
        </div>
      </div>
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-bold text-lg">{product.name}</h3>
          <p className="text-sm text-black/50">{product.category}</p>
          {(product.showLikes || isAdmin) && product.likesCount !== undefined && product.likesCount > 0 && (
            <p className={cn(
              "text-[10px] font-bold mt-1 flex items-center",
              isAdmin && !product.showLikes ? "text-stone-400 italic" : "text-black/30"
            )}>
              <Heart size={10} className="mr-1" fill="currentColor" /> 
              {product.likesCount} curtidas {isAdmin && !product.showLikes && "(Privado)"}
            </p>
          )}
        </div>
        <p className="font-mono font-bold">€{product.price.toFixed(2)}</p>
      </div>
    </motion.div>
  );
};

const AdminProductModal = ({ onClose }: { onClose: () => void }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Camisetas');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [video, setVideo] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (type === 'image') setImage(reader.result as string);
      else setVideo(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) return alert('Adicione pelo menos uma foto');
    
    setUploading(true);
    try {
      await addDoc(collection(db, 'products'), {
        name,
        price: parseFloat(price),
        category,
        description,
        images: [image],
        videoUrl: video,
        likesCount: 0,
        showLikes: false,
        isFutureLaunch: false,
        createdAt: new Date().toISOString()
      });
      onClose();
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar produto');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold tracking-tighter">Novo Produto</h3>
          <button onClick={onClose} className="p-2 hover:bg-stone-100 rounded-full">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-black/40">Nome</label>
              <input required value={name} onChange={e => setName(e.target.value)} className="w-full bg-stone-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-black" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-black/40">Preço (€)</label>
              <input required type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} className="w-full bg-stone-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-black" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-black/40">Categoria</label>
            <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-stone-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-black">
              <option>Camisetas</option>
              <option>Hoodies</option>
              <option>Calças</option>
              <option>Acessórios</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-black/40">Descrição</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-stone-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-black h-24 resize-none" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-black/40">Foto</label>
              <div className="relative aspect-square bg-stone-100 rounded-xl border-2 border-dashed border-black/10 flex flex-col items-center justify-center overflow-hidden">
                {image ? (
                  <img src={image} className="w-full h-full object-cover" />
                ) : (
                  <>
                    <Upload size={24} className="text-black/20 mb-2" />
                    <span className="text-[10px] font-bold text-black/30">UPLOAD</span>
                  </>
                )}
                <input type="file" accept="image/*" onChange={e => handleFileChange(e, 'image')} className="absolute inset-0 opacity-0 cursor-pointer" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-black/40">Vídeo (Opcional)</label>
              <div className="relative aspect-square bg-stone-100 rounded-xl border-2 border-dashed border-black/10 flex flex-col items-center justify-center overflow-hidden">
                {video ? (
                  <video src={video} className="w-full h-full object-cover" />
                ) : (
                  <>
                    <Play size={24} className="text-black/20 mb-2" />
                    <span className="text-[10px] font-bold text-black/30">UPLOAD</span>
                  </>
                )}
                <input type="file" accept="video/*" onChange={e => handleFileChange(e, 'video')} className="absolute inset-0 opacity-0 cursor-pointer" />
              </div>
            </div>
          </div>

          <button 
            disabled={uploading}
            type="submit" 
            className="w-full bg-black text-white py-4 rounded-xl font-bold hover:bg-black/90 transition-all disabled:opacity-50"
          >
            {uploading ? 'Salvando...' : 'Criar Produto'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const Marketplace = ({ user }: { user: UserProfile | null }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [loading, setLoading] = useState(true);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const q = query(collection(db, 'products'), where('isFutureLaunch', '==', false));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const prods = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      setProducts(prods);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const sampleProducts: Product[] = [
    {
      id: '1',
      name: 'Camiseta Oversized Noir',
      description: 'Algodão premium 240g, corte moderno.',
      price: 45.00,
      category: 'Camisetas',
      images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=1000'],
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-man-in-a-black-t-shirt-standing-in-the-rain-34491-large.mp4',
      stock: 10,
      likesCount: 12,
      showLikes: true,
      isFutureLaunch: false
    },
    {
      id: '2',
      name: 'Hoodie Vanguarda Grey',
      description: 'Moletom pesado com bordado minimalista.',
      price: 85.00,
      category: 'Hoodies',
      images: ['https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=1000'],
      stock: 5,
      likesCount: 8,
      showLikes: false,
      isFutureLaunch: false
    },
    {
      id: '3',
      name: 'Calça Cargo Tech',
      description: 'Tecido ripstop com múltiplos bolsos.',
      price: 120.00,
      category: 'Calças',
      images: ['https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&q=80&w=1000'],
      stock: 8,
      likesCount: 5,
      showLikes: true,
      isFutureLaunch: false
    }
  ];

  const allProducts = products.length > 0 ? products : sampleProducts;

  const filteredProducts = allProducts.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Todos' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="pt-24 pb-20 px-4 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <h2 className="text-4xl font-bold tracking-tighter">MARKETPLACE</h2>
            {isAdmin && (
              <button 
                onClick={() => setShowAdminModal(true)}
                className="bg-black text-white p-2 rounded-full hover:scale-110 transition-transform"
              >
                <Plus size={20} />
              </button>
            )}
          </div>
          <p className="text-black/50">Explore nossa coleção atual</p>
        </div>
        
        <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-black/30 group-focus-within:text-black transition-colors" size={18} />
            <input 
              type="text"
              placeholder="Buscar peças..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-6 py-3 bg-stone-100 rounded-full text-sm outline-none focus:ring-2 focus:ring-black w-full sm:w-64 transition-all"
            />
          </div>
          <div className="flex space-x-2 overflow-x-auto pb-2 sm:pb-0 no-scrollbar">
            {['Todos', 'Camisetas', 'Hoodies', 'Calças'].map(cat => (
              <button 
                key={cat} 
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "px-4 py-3 text-[10px] font-bold uppercase tracking-widest border rounded-full transition-all whitespace-nowrap",
                  selectedCategory === cat 
                    ? "bg-black text-white border-black" 
                    : "border-black/10 hover:border-black"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => (
            <div key={product.id}>
              <ProductCard product={product} user={user} />
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <div className="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search size={32} className="text-black/20" />
          </div>
          <h3 className="text-xl font-bold">Nenhum resultado encontrado</h3>
          <p className="text-black/50">Tente buscar por outro termo ou categoria.</p>
        </div>
      )}

      {showAdminModal && <AdminProductModal onClose={() => setShowAdminModal(false)} />}
    </div>
  );
};

const Launches = () => {
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setJoined(true);
      setEmail('');
    }
  };

  return (
    <div className="pt-24 pb-20 px-4 max-w-7xl mx-auto">
      <h2 className="text-4xl font-bold tracking-tighter mb-4">FUTUROS LANÇAMENTOS</h2>
      <p className="text-black/50 mb-12">O que está por vir na Vanguarda</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="aspect-square rounded-3xl overflow-hidden bg-black relative">
          <img 
            src="https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&q=80&w=1000" 
            alt="Teaser" 
            className="w-full h-full object-cover opacity-40 grayscale"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white">
              <p className="text-xs uppercase tracking-[0.5em] mb-4">Coming Soon</p>
              <h3 className="text-5xl font-bold tracking-tighter">CYBER PUNK<br/>COLLECTION</h3>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-stone-100 p-8 rounded-3xl">
            <h4 className="text-2xl font-bold mb-4">Grupo de Espera</h4>
            <p className="text-black/60 mb-6">
              Seja o primeiro a saber quando as novas peças estiverem disponíveis. 
              Membros do grupo de espera têm acesso antecipado de 24h e frete prioritário.
            </p>
            {joined ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-emerald-50 text-emerald-700 p-4 rounded-xl font-medium flex items-center"
              >
                <Package className="mr-2" size={20} />
                Você está na lista! Verifique seu email em breve.
              </motion.div>
            ) : (
              <form onSubmit={handleJoin} className="space-y-4">
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Seu melhor email" 
                  className="w-full bg-white border border-black/10 rounded-xl px-6 py-4 focus:ring-2 focus:ring-black outline-none"
                />
                <button type="submit" className="w-full bg-black text-white py-4 rounded-xl font-bold hover:bg-black/90 transition-all">
                  Entrar no Grupo de Espera
                </button>
              </form>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-black/5 p-6 rounded-2xl">
              <p className="text-3xl font-bold mb-1">01</p>
              <p className="text-xs uppercase tracking-widest text-black/50">Lançamento Abril</p>
            </div>
            <div className="border border-black/5 p-6 rounded-2xl">
              <p className="text-3xl font-bold mb-1">15</p>
              <p className="text-xs uppercase tracking-widest text-black/50">Peças Exclusivas</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Stores = () => {
  const stores: Store[] = [
    { id: '1', name: 'Vanguarda Flagship', address: 'Av. da Liberdade, 123', city: 'Lisboa' },
    { id: '2', name: 'Vanguarda Porto', address: 'Rua de Santa Catarina, 456', city: 'Porto' },
    { id: '3', name: 'Vanguarda Algarve', address: 'Marina de Vilamoura', city: 'Loulé' }
  ];

  return (
    <div className="pt-24 pb-20 px-4 max-w-7xl mx-auto">
      <h2 className="text-4xl font-bold tracking-tighter mb-4">NOSSAS LOJAS</h2>
      <p className="text-black/50 mb-12">Encontre-nos nos principais centros urbanos</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {stores.map(store => (
          <div key={store.id} className="group cursor-pointer">
            <div className="aspect-video bg-stone-100 rounded-2xl mb-6 overflow-hidden relative">
              <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
              <img 
                src={`https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&q=80&w=800&seed=${store.id}`} 
                alt={store.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <h3 className="text-xl font-bold mb-1">{store.name}</h3>
            <p className="text-black/50 text-sm">{store.address}</p>
            <p className="text-black/70 font-medium">{store.city}</p>
            <a 
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${store.name} ${store.address} ${store.city}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 text-xs font-bold uppercase tracking-widest flex items-center group-hover:translate-x-2 transition-transform"
            >
              Ver no Mapa <ArrowRight size={14} className="ml-2" />
            </a>
          </div>
        ))}
      </div>

      <div className="mt-20 bg-black text-white p-12 rounded-[3rem] text-center">
        <h3 className="text-3xl font-bold mb-4">Entrega ao Domicílio</h3>
        <p className="text-white/60 mb-8 max-w-xl mx-auto">
          Não consegue visitar uma loja? Sem problemas. Oferecemos frete gratuito 
          em todas as compras online com entrega em 24-48h.
        </p>
        <div className="flex justify-center space-x-8">
          <div className="flex items-center">
            <Truck className="mr-2" />
            <span className="text-sm font-medium">Frete Grátis</span>
          </div>
          <div className="flex items-center">
            <Package className="mr-2" />
            <span className="text-sm font-medium">Embalagem Eco</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const HistoryPage = () => (
  <div className="pt-24 pb-20 px-4 max-w-3xl mx-auto">
    <h2 className="text-5xl font-bold tracking-tighter mb-12 text-center">NOSSA HISTÓRIA</h2>
    
    <div className="space-y-12 text-lg leading-relaxed text-black/80">
      <p className="first-letter:text-7xl first-letter:font-bold first-letter:mr-3 first-letter:float-left">
        A Vanguarda nasceu nas ruas de Lisboa em 2022, com o propósito de unir a 
        estética urbana contemporânea à qualidade artesanal. O que começou como 
        um pequeno projeto de design independente transformou-se num movimento 
        que celebra a individualidade e a cultura local.
      </p>
      
      <div className="aspect-video rounded-3xl overflow-hidden my-12">
        <img 
          src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&q=80&w=1000" 
          alt="Studio" 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      <h3 className="text-3xl font-bold tracking-tight mt-16 mb-6">Manifesto</h3>
      <p>
        Não fazemos apenas roupa. Criamos armaduras para a selva urbana. Cada costura, 
        cada detalhe e cada material é escolhido para durar e para contar uma história. 
        Acreditamos na moda lenta, na produção ética e na valorização de quem faz.
      </p>

      <blockquote className="border-l-4 border-black pl-8 py-4 my-12 italic text-2xl font-serif">
        "Vanguarda não é sobre estar à frente, é sobre nunca olhar para trás."
      </blockquote>

      <p>
        Hoje, somos uma comunidade global de criativos, exploradores e visionários. 
        Nossas lojas físicas são espaços de encontro, e nosso marketplace digital 
        é a porta de entrada para um novo conceito de consumo consciente.
      </p>
    </div>
  </div>
);

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setUser({ uid: firebaseUser.uid, ...userDoc.data() } as UserProfile);
        } else {
          // Create new user profile
          const urlParams = new URLSearchParams(window.location.search);
          const provenance = urlParams.get('ref') || 'organic';
          
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || 'Usuário',
            email: firebaseUser.email || '',
            role: 'customer',
            provenance,
            createdAt: new Date().toISOString()
          };
          await setDoc(doc(db, 'users', firebaseUser.uid), newProfile);
          setUser(newProfile);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-white">
        <motion.div 
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-2xl font-bold tracking-tighter"
        >
          VANGUARDA
        </motion.div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-white font-sans text-black selection:bg-black selection:text-white">
        <Navbar user={user} />
        <WhatsAppButton />
        <CustomContextMenu />
        
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/marketplace" element={<Marketplace user={user} />} />
            <Route path="/launches" element={<Launches />} />
            <Route path="/stores" element={<Stores />} />
            <Route path="/history" element={<HistoryPage />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}
