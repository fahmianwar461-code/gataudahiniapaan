import { AnimatePresence, motion } from 'framer-motion';
import flowerTransitionVideo from '../../DY.mp4';

export default function FlowerWipeTransition({ isActive, onComplete, reducedMotion = false }) {
  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className="flower-wipe"
          role="status"
          aria-label="Membuka halaman berikutnya"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : .6, ease: 'easeInOut' }}
        >
          <video
            className="flower-wipe-video"
            src={flowerTransitionVideo}
            autoPlay
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            onLoadedMetadata={(event) => {
              const video = event.currentTarget;
              video.currentTime = Math.max(0, video.duration - 2);
            }}
            onEnded={onComplete}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
