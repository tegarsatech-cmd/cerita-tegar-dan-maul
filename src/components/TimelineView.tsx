import React from 'react';
import { Memory } from '../types';
import { Calendar, Compass, Heart, Sparkles, Star } from 'lucide-react';
import { motion } from 'motion/react';

interface TimelineViewProps {
  memories: Memory[];
}

export default function TimelineView({ memories }: TimelineViewProps) {
  // Sort memories chronologically
  const sortedMemories = [...memories].sort((a, b) => {
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });

  return (
    <div className="space-y-8">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 bg-[#FFF0F3] border border-pink-100 text-[#FF4D8D] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
          <Compass className="w-3.5 h-3.5 animate-spin" />
          <span>Garis Waktu Perjalanan</span>
        </div>
        <h2 className="font-serif text-3xl font-extrabold text-gray-800">Cerita Cinta Tegar & Maul</h2>
        <p className="text-sm text-gray-500 leading-relaxed">
          Setiap langkah, setiap tawa, dan setiap momen berharga yang telah kita lalui bersama terukir abadi di sini.
        </p>
      </div>

      {/* Vertical Timeline container */}
      <div className="relative max-w-2xl mx-auto px-4 py-8">
        {/* Center dotted line */}
        <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 border-l-2 border-dashed border-[#FF85B2] transform md:-translate-x-1/2 pointer-events-none" />

        {/* Start Milestone - Jadian Day */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative mb-12 flex flex-col md:flex-row items-stretch"
        >
          {/* Bullet Circle */}
          <div className="absolute left-4 md:left-1/2 transform -translate-x-1/2 w-8 h-8 rounded-full bg-[#FF85B2] border-4 border-white flex items-center justify-center shadow-md z-10">
            <Heart className="w-3.5 h-3.5 text-white fill-white animate-pulse" />
          </div>

          {/* Left panel for md screen */}
          <div className="w-full md:w-1/2 md:pr-12 md:text-right pl-12 md:pl-0">
            <span className="inline-block bg-[#FFF0F3] text-[#FF4D8D] text-xs font-bold px-2.5 py-1 rounded-full font-mono mb-2">
              7 Maret 2026
            </span>
            <h3 className="text-lg font-bold text-[#FF4D8D] font-serif">Awal Cerita Indah Kita 💍</h3>
            <p className="text-sm text-gray-500 mt-1">
              Hari di mana Tegar dan Maul sepakat untuk berjalan bergandengan tangan, saling menjaga, dan menenun impian bersama.
            </p>
          </div>

          {/* Spacer for md screen */}
          <div className="hidden md:block w-1/2 pl-12" />
        </motion.div>

        {/* Dynamic memories list */}
        {sortedMemories.map((mem, idx) => {
          const isLeft = idx % 2 === 0;
          return (
            <motion.div
              key={mem.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5 }}
              className="relative mb-12 flex flex-col md:flex-row items-stretch"
            >
              {/* Bullet circle */}
              <div className="absolute left-4 md:left-1/2 transform -translate-x-1/2 w-8 h-8 rounded-full bg-pink-100 border-4 border-white flex items-center justify-center shadow-md z-10">
                <Star className="w-3 h-3 text-[#FF4D8D] fill-[#FF85B2]" />
              </div>

              {/* Conditional alignment layout */}
              {isLeft ? (
                <>
                  {/* Left content card */}
                  <div className="w-full md:w-1/2 md:pr-12 md:text-right pl-12 md:pl-0">
                    <span className="inline-block bg-[#FFF0F3] text-[#FF4D8D] text-xs font-bold px-2.5 py-1 rounded-full font-mono mb-2">
                      {mem.date}
                    </span>
                    <h4 className="text-base font-extrabold text-gray-800 font-serif">{mem.title}</h4>
                    <p className="text-xs text-gray-500 line-clamp-3 md:line-clamp-none mt-1.5 leading-relaxed font-sans">
                      {mem.caption}
                    </p>
                    {mem.mediaUrl && (
                      <div className="mt-3 flex justify-start md:justify-end">
                        <img 
                          src={mem.mediaUrl} 
                          alt={mem.title} 
                          className="w-36 h-24 object-cover rounded-xl border border-pink-100 shadow-sm"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                  </div>
                  {/* Right empty spacer */}
                  <div className="hidden md:block w-1/2 pl-12" />
                </>
              ) : (
                <>
                  {/* Left empty spacer */}
                  <div className="hidden md:block w-1/2 pr-12" />
                  {/* Right content card */}
                  <div className="w-full md:w-1/2 pl-12">
                    <span className="inline-block bg-[#FFF0F3] text-[#FF4D8D] text-xs font-bold px-2.5 py-1 rounded-full font-mono mb-2">
                      {mem.date}
                    </span>
                    <h4 className="text-base font-extrabold text-gray-800 font-serif">{mem.title}</h4>
                    <p className="text-xs text-gray-500 mt-1.5 leading-relaxed font-sans">
                      {mem.caption}
                    </p>
                    {mem.mediaUrl && (
                      <div className="mt-3">
                        <img 
                          src={mem.mediaUrl} 
                          alt={mem.title} 
                          className="w-36 h-24 object-cover rounded-xl border border-pink-100 shadow-sm"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          );
        })}

        {/* Final Ending Milestone */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center pt-8"
        >
          <div className="inline-flex items-center gap-1.5 bg-[#FF85B2] text-white text-xs font-bold px-4 py-2 rounded-full shadow-md shadow-pink-100 animate-pulse">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dan Perjalanan Masih Berlanjut...</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
