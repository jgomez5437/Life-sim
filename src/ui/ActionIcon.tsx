import {
  Apple,
  Award,
  BookOpen,
  Brain,
  Briefcase,
  Camera,
  Code2,
  Coffee,
  Droplets,
  Dumbbell,
  Flame,
  FlaskConical,
  Footprints,
  Gamepad2,
  Heart,
  Home,
  Laptop,
  Leaf,
  Mail,
  MessageCircle,
  Moon,
  Music,
  Paintbrush,
  Palette,
  PenTool,
  Phone,
  Pizza,
  ShieldCheck,
  Shirt,
  Smile,
  Sofa,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Trophy,
  Truck,
  Tv,
  Users,
  Utensils,
  Wrench,
  Zap,
} from 'lucide-react';

export function ActionIcon({ name, size = 15 }: { name: string; size?: number }) {
  switch (name) {
    case 'moon':
      return <Moon size={size} />;
    case 'sun':
      return <Sun size={size} />;
    case 'sofa':
      return <Sofa size={size} />;
    case 'apple':
      return <Apple size={size} />;
    case 'utensils':
      return <Utensils size={size} />;
    case 'flame':
      return <Flame size={size} />;
    case 'coffee':
      return <Coffee size={size} />;
    case 'pen':
      return <PenTool size={size} />;
    case 'phone':
      return <Phone size={size} />;
    case 'shirt':
      return <Shirt size={size} />;
    case 'tv':
      return <Tv size={size} />;
    case 'gamepad':
      return <Gamepad2 size={size} />;
    case 'book':
      return <BookOpen size={size} />;
    case 'droplet':
      return <Droplets size={size} />;
    case 'sparkles':
      return <Sparkles size={size} />;
    case 'zap':
      return <Zap size={size} />;
    case 'smile':
      return <Smile size={size} />;
    case 'leaf':
      return <Leaf size={size} />;
    case 'briefcase':
      return <Briefcase size={size} />;
    case 'pizza':
      return <Pizza size={size} />;
    case 'music':
      return <Music size={size} />;
    case 'camera':
      return <Camera size={size} />;
    case 'message':
      return <MessageCircle size={size} />;
    case 'users':
      return <Users size={size} />;
    case 'truck':
      return <Truck size={size} />;
    case 'award':
      return <Award size={size} />;
    case 'code':
      return <Code2 size={size} />;
    case 'palette':
      return <Palette size={size} />;
    case 'brush':
      return <Paintbrush size={size} />;
    case 'dumbbell':
      return <Dumbbell size={size} />;
    case 'laptop':
      return <Laptop size={size} />;
    case 'brain':
      return <Brain size={size} />;
    case 'star':
      return <Star size={size} />;
    case 'flask':
      return <FlaskConical size={size} />;
    case 'trophy':
      return <Trophy size={size} />;
    case 'heart':
      return <Heart size={size} />;
    case 'home':
      return <Home size={size} />;
    case 'wrench':
      return <Wrench size={size} />;
    case 'trash':
      return <Trash2 size={size} />;
    case 'mail':
      return <Mail size={size} />;
    case 'shield':
      return <ShieldCheck size={size} />;
    case 'footprints':
    default:
      return <Footprints size={size} />;
  }
}
