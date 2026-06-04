// SparkleBackground.tsx
"use client"
import React, { useRef, useEffect } from 'react';

const SparkleBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let stars: any[] = [];
    let shootingStars: any[] = [];

    const createStars = (count: number) => {
      stars = [];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1 + 0.5,
          opacity: Math.random(),
          fade: Math.random() * 0.03 + 0.01, // Twinkle speed
        });
      }
    };

    const createShootingStar = () => {
      shootingStars.push({
        x: Math.random() * width,
        y: Math.random() * (height / 2), // Start in top half
        len: Math.random() * 80 + 10,
        speed: Math.random() * 10 + 6,
        size: Math.random() * 1 + 0.5,
        opacity: 1,
      });
    };

    const drawStars = () => {
      stars.forEach(star => {
        // Twinkle effect
        star.opacity += star.fade;
        if (star.opacity <= 0 || star.opacity >= 1) {
          star.fade = -star.fade;
        }

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.fill();
      });
    };

    const drawShootingStars = () => {
      shootingStars = shootingStars.filter(star => {
        // Move star
        star.x += star.speed;
        star.y += star.speed * 0.5; // Angled trajectory
        star.opacity -= 0.02; // Fade out
        
        // Remove if off-screen or faded
        if (star.opacity <= 0 || star.x > width || star.y > height) {
          return false; 
        }

        ctx.beginPath();
        ctx.moveTo(star.x, star.y);
        ctx.lineTo(star.x - star.len, star.y - star.len * 0.5);
        ctx.strokeStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.lineWidth = star.size;
        ctx.stroke();
        return true; // Keep star
      });
    };

    let animationFrameId: number;

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      
      drawStars();
      drawShootingStars();

      // Occasionally add a new shooting star
      if (Math.random() < 0.015) {
        createShootingStar();
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      // Adjust star density based on screen size
      createStars(Math.floor((width * height) / 10000)); 
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Initial setup
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 z-[3] bg-black" />;
};

export default SparkleBackground;