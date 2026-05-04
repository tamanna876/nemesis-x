import React, { useEffect, useRef } from 'react';

/**
 * CyberGlobe Component
 * A canvas-based 3D globe visualization representing global threat monitoring.
 */
const CyberGlobe = ({ attacks = [] }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let rotation = 0;

    const resize = () => {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = Math.min(centerX, centerY) * 0.8;

      rotation += 0.005;

      // Draw Lat/Lon lines
      ctx.strokeStyle = 'rgba(0, 255, 65, 0.2)';
      ctx.lineWidth = 1;
      
      for (let i = 0; i < 12; i++) {
        // Vertical lines
        ctx.beginPath();
        const rot = rotation + (i * Math.PI) / 6;
        for (let j = 0; j <= 20; j++) {
          const lat = (j * Math.PI) / 10 - Math.PI / 2;
          const x = centerX + radius * Math.cos(lat) * Math.sin(rot);
          const y = centerY + radius * Math.sin(lat);
          if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Horizontal lines
        ctx.beginPath();
        const hLat = (i * Math.PI) / 10 - Math.PI / 2;
        const hRadius = radius * Math.cos(hLat);
        const hY = centerY + radius * Math.sin(hLat);
        for (let k = 0; k <= 50; k++) {
          const hRot = rotation + (k * Math.PI) / 25;
          const hX = centerX + hRadius * Math.sin(hRot);
          if (k === 0) ctx.moveTo(hX, hY); else ctx.lineTo(hX, hY);
        }
        ctx.stroke();
      }

      // Draw attacks as hotspots
      attacks.forEach(p => {
        const rot = rotation + (p.lon * Math.PI) / 180;
        const lat = (p.lat * Math.PI) / 180;
        
        // Only draw if on the front side
        if (Math.cos(rot) > 0) {
          const x = centerX + radius * Math.cos(lat) * Math.sin(rot);
          const y = centerY - radius * Math.sin(lat);
          
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
          ctx.beginPath();
          ctx.arc(x, y, 10 + Math.sin(Date.now() / 200) * 5, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [attacks]);

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />;
};

export default CyberGlobe;
