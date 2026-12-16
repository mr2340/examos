import { motion } from 'framer-motion';
import { Layers, Database, Globe, Smartphone, ShieldCheck, Cpu, Cloud, Code2, Layout, Palette, Terminal, Zap } from 'lucide-react';

const Stack = () => {
  const techs = [
    { name: 'React', icon: <Layers size={20} /> },
    { name: 'Node.js', icon: <Cpu size={20} /> },
    { name: 'MongoDB', icon: <Database size={20} /> },
    { name: 'TypeScript', icon: <ShieldCheck size={20} /> },
    { name: 'Express', icon: <Globe size={20} /> },
    { name: 'ReactNative', icon: <Smartphone size={20} /> },
    { name: 'AWS Cloud', icon: <Cloud size={20} /> },
    { name: 'Tailwind', icon: <Layout size={20} /> },
    { name: 'Next.js', icon: <Zap size={20} /> },
    { name: 'Figma', icon: <Palette size={20} /> },
    { name: 'Python', icon: <Code2 size={20} /> },
    { name: 'Docker', icon: <Terminal size={20} /> },
  ];

  // Double the array for seamless loop
  const doubledTechs = [...techs, ...techs];

  return (
    <section className="stack-marquee-section">
      <div className="marquee-content">
        {doubledTechs.map((tech, idx) => (
          <div key={idx} className="stack-item">
            <div className="stack-icon">{tech.icon}</div>
            <span>{tech.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Stack;
