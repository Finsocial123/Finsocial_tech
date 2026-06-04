"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Globe, { GlobeMethods } from "react-globe.gl";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SparkleBackground from "./SparkleBackground";

gsap.registerPlugin(ScrollTrigger);

// Vertex shader - passes normal vector to fragment shader
const atmosphereVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Fragment shader - creates the gradient glow effect
const atmosphereFragmentShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  uniform vec3 uColor1;
  uniform vec3 uColor2;

  void main() {
    // Create a sharper, thinner rim glow
    float intensity = pow(0.5 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.5);
    
    // Blend colors vertically (top to bottom)
    float blend = (normalize(vPosition).x + 1.0) / 2.0;
    vec3 color = mix(uColor1, uColor2, blend);
    
    // Thin, bright border
    gl_FragColor = vec4(color, intensity * 2.0);
  }
`;

interface FinancialEntity {
  id: string;
  acronym: string;
  fullName: string;
  assetClass: string;
  country: string;
  flag: string;
  logo: string;
  lat: number;
  lng: number;
  position: [number, number, number];
}

const stockData: FinancialEntity[] = [
  // --- NORTH AMERICA ---
  {
    id: "1",
    acronym: "FINRA",
    fullName: "Financial Industry Regulatory Authority",
    assetClass: "Bonds, Equities, Options",
    country: "USA",
    flag: "🇺🇸",
    logo: "/assets/logos/finra.png",
    lat: 38.9072,
    lng: -77.0369,
    position: [0, 0, 0],
  },
  {
    id: "2",
    acronym: "SEC",
    fullName: "Securities and Exchange Commission",
    assetClass: "Equities, Digital Assets",
    country: "USA",
    flag: "🇺🇸",
    logo: "/assets/logos/sec.png",
    lat: 40.7128,
    lng: -74.006,
    position: [0, 0, 0],
  },
  {
    id: "3",
    acronym: "CFTC",
    fullName: "Commodity Futures Trading Commission",
    assetClass: "Derivatives, Futures",
    country: "USA",
    flag: "🇺🇸",
    logo: "/assets/logos/cftc.png",
    lat: 41.8781,
    lng: -87.6298,
    position: [0, 0, 0],
  },
  {
    id: "4",
    acronym: "CIRO",
    fullName: "Canadian Investment Regulatory Organization",
    assetClass: "Equities, Mutual Funds",
    country: "Canada",
    flag: "🇨🇦",
    logo: "/assets/logos/ciro.png",
    lat: 43.651,
    lng: -79.3832,
    position: [0, 0, 0],
  },
  {
    id: "5",
    acronym: "CNBV",
    fullName: "Comisión Nacional Bancaria y de Valores",
    assetClass: "Equities, Bonds",
    country: "Mexico",
    flag: "🇲🇽",
    logo: "/assets/logos/cnbv.png",
    lat: 19.4326,
    lng: -99.1332,
    position: [0, 0, 0],
  },

  // --- EUROPE ---
  {
    id: "6",
    acronym: "FCA",
    fullName: "Financial Conduct Authority",
    assetClass: "Equities, Forex",
    country: "UK",
    flag: "🇬🇧",
    logo: "/assets/logos/fca.png",
    lat: 51.5074,
    lng: -0.1278,
    position: [0, 0, 0],
  },
  {
    id: "7",
    acronym: "ESMA",
    fullName: "European Securities and Markets Authority",
    assetClass: "Equities, Derivatives",
    country: "EU",
    flag: "🇪🇺",
    logo: "/assets/logos/esma.png",
    lat: 48.8566,
    lng: 2.3522,
    position: [0, 0, 0],
  },
  {
    id: "8",
    acronym: "BaFin",
    fullName: "Federal Financial Supervisory Authority",
    assetClass: "Bonds, Equities",
    country: "Germany",
    flag: "🇩🇪",
    logo: "/assets/logos/bafin.png",
    lat: 50.1109,
    lng: 8.6821,
    position: [0, 0, 0],
  },
  {
    id: "9",
    acronym: "FINMA",
    fullName: "Swiss Financial Market Supervisory Authority",
    assetClass: "Equities, Wealth Management",
    country: "Switzerland",
    flag: "🇨🇭",
    logo: "/assets/logos/finma.png",
    lat: 46.948,
    lng: 7.4474,
    position: [0, 0, 0],
  },

  // --- ASIA & PACIFIC ---
  {
    id: "10",
    acronym: "SEBI",
    fullName: "Securities and Exchange Board of India",
    assetClass: "Equities, Commodities",
    country: "India",
    flag: "🇮🇳",
    logo: "/assets/logos/sebi.png",
    lat: 19.076,
    lng: 72.8777,
    position: [0, 0, 0],
  },
  {
    id: "11",
    acronym: "SFC",
    fullName: "Securities and Futures Commission",
    assetClass: "Equities, Digital Assets",
    country: "Hong Kong",
    flag: "🇭🇰",
    logo: "/assets/logos/sfc.png",
    lat: 22.3193,
    lng: 114.1694,
    position: [0, 0, 0],
  },
  {
    id: "12",
    acronym: "MAS",
    fullName: "Monetary Authority of Singapore",
    assetClass: "Forex, Equities",
    country: "Singapore",
    flag: "🇸🇬",
    logo: "/assets/logos/mas.png",
    lat: 1.3521,
    lng: 103.8198,
    position: [0, 0, 0],
  },
  {
    id: "13",
    acronym: "FSA",
    fullName: "Financial Services Agency",
    assetClass: "Equities, Bonds",
    country: "Japan",
    flag: "🇯🇵",
    logo: "/assets/logos/fsa.png",
    lat: 35.6762,
    lng: 139.6503,
    position: [0, 0, 0],
  },
  {
    id: "14",
    acronym: "ASIC",
    fullName: "Australian Securities & Investments Commission",
    assetClass: "Equities, Derivatives",
    country: "Australia",
    flag: "🇦🇺",
    logo: "/assets/logos/asic.png",
    lat: -33.8688,
    lng: 151.2093,
    position: [0, 0, 0],
  },
  {
    id: "15",
    acronym: "CSRC",
    fullName: "China Securities Regulatory Commission",
    assetClass: "Equities, Commodities",
    country: "China",
    flag: "🇨🇳",
    logo: "/assets/logos/csrc.png",
    lat: 39.9042,
    lng: 116.4074,
    position: [0, 0, 0],
  },

  // --- MIDDLE EAST & AFRICA ---
  {
    id: "16",
    acronym: "DFSA",
    fullName: "Dubai Financial Services Authority",
    assetClass: "Equities, Islamic Finance",
    country: "UAE",
    flag: "🇦🇪",
    logo: "/assets/logos/dfsa.png",
    lat: 25.2048,
    lng: 55.2708,
    position: [0, 0, 0],
  },
  {
    id: "17",
    acronym: "FSCA",
    fullName: "Financial Sector Conduct Authority",
    assetClass: "Equities, Bonds",
    country: "South Africa",
    flag: "🇿🇦",
    logo: "/assets/logos/fsca.png",
    lat: -25.7479,
    lng: 28.2293,
    position: [0, 0, 0],
  },
];

interface CountryData {
  type: string;
  features: any[];
}

const GlobeComponent = () => {
  const [hoveredPoint, setHoveredPoint] = useState<FinancialEntity | null>(
    null,
  );
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [countries, setCountries] = useState<CountryData>({
    type: "FeatureCollection",
    features: [],
  });
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const [isGlobeReady, setIsGlobeReady] = useState(false);

  const isMobile = windowSize.width < 640; 


  // Load GeoJSON and setup controls
  useEffect(() => {
    fetch("/custom.geo.json")
      .then((res) => res.json())
      .then((data: CountryData) => {
        setCountries(data);
      })
      .catch((err) => console.error("Error fetching GeoJSON:", err));

    if (globeRef.current && isGlobeReady) {
      const controls = globeRef.current.controls();
      controls.autoRotate = true;
      controls.autoRotateSpeed = 1.2;
      controls.enableZoom = false;
      controls.enableRotate = !isMobile;

      // Change globe material color
      const scene = globeRef.current.scene();
      if (scene) {
        scene.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            // Change the globe sphere material color
            if (child.material && child.geometry.type === "SphereGeometry") {
              const material = child.material as THREE.Material;
              if ("color" in material) {
                (material as any).color = new THREE.Color(0x000000);
              }
            }
          }
        });
      }

      // Use flat lighting for uniform globe visibility
      if (scene) {
        setTimeout(() => {
          // Remove ALL existing lights completely
          const lightsToRemove: THREE.Light[] = [];
          scene.traverse((child) => {
            if (child instanceof THREE.Light) {
              lightsToRemove.push(child);
            }
          });

          lightsToRemove.forEach((light) => {
            scene.remove(light);
          });

          // Add only uniform ambient light
          const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
          scene.add(ambientLight);
        }, 200);
      }
    }
  }, [isGlobeReady, isMobile]);

  // Add custom atmosphere with shader
  useEffect(() => {
    if (!globeRef.current || !isGlobeReady) return;

    const timeout = setTimeout(() => {
      const scene = globeRef.current?.scene();
      if (!scene) return;

      // Define gradient colors
      const colorCyan = new THREE.Color(0x00ffff);
      const colorMagenta = new THREE.Color(0xffef9f);

      // Create shader material
      const atmosphereMaterial = new THREE.ShaderMaterial({
        vertexShader: atmosphereVertexShader,
        fragmentShader: atmosphereFragmentShader,
        uniforms: {
          uColor1: { value: colorCyan },
          uColor2: { value: colorMagenta },
        },
        transparent: true,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      // Create atmosphere geometry
      const GLOBE_RADIUS = 100;
      const atmosphereGeometry = new THREE.SphereGeometry(
        GLOBE_RADIUS * 1.12,
        64,
        64,
      );

      // Create and add atmosphere mesh
      const atmosphereMesh = new THREE.Mesh(
        atmosphereGeometry,
        atmosphereMaterial,
      );

      atmosphereMesh.name = "customAtmosphere";
      scene.add(atmosphereMesh);
    }, 100);

    return () => {
      clearTimeout(timeout);
    };
  }, [isGlobeReady]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const pointsData = useMemo(() => stockData, []);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    setMousePosition({ x: event.clientX, y: event.clientY });
  };

  // const tooltipStyle = useMemo(() => {
  //   const tooltipWidth = 320;
  //   const xOffset = 20;
  //   const yOffset = -20;
  //   const xPos =
  //     mousePosition.x + xOffset + tooltipWidth > windowSize.width
  //       ? mousePosition.x - tooltipWidth - xOffset
  //       : mousePosition.x + xOffset;

  //   return {
  //     left: `${xPos}px`,
  //     top: `${mousePosition.y + yOffset}px`,
  //     transform: "translateY(-100%)",
  //     pointerEvents: "none" as const,
  //   };
  // }, [mousePosition, windowSize.width]);

  const tooltipStyle = useMemo(() => {
    const tooltipWidth = Math.min(280, windowSize.width - 32); // never wider than screen
    const xOffset = 12;
    const yOffset = 12;

    const isMobile = windowSize.width < 640;

    if (isMobile) {
      // Pin to bottom-center on mobile
      return {
        left: "50%",
        bottom: "80px",
        top: "auto",
        transform: "translateX(-50%)",
        width: `${tooltipWidth}px`,
        pointerEvents: "none" as const,
      };
    }

    const xPos =
      mousePosition.x + xOffset + tooltipWidth > windowSize.width
        ? mousePosition.x - tooltipWidth - xOffset
        : mousePosition.x + xOffset;

    return {
      left: `${xPos}px`,
      top: `${mousePosition.y + yOffset}px`,
      transform: "translateY(-100%)",
      width: `${tooltipWidth}px`,
      pointerEvents: "none" as const,
    };
  }, [mousePosition, windowSize]);

  return (
    <>
      <div
        className="relative w-full min-h-screen bg-black overflow-hidden"
        onMouseMove={handleMouseMove}
      >
        <SparkleBackground />
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <Globe
            width={
              windowSize.width < 640
                ? windowSize.width * 0.85
                : windowSize.width
            }
            height={
              windowSize.width < 640
                ? windowSize.height * 0.6
                : windowSize.height
            }
            ref={globeRef}
            backgroundColor="rgba(0,0,0,0)"
            atmosphereColor="rgba(0,0,0,0)"
            atmosphereAltitude={0}
            onGlobeReady={() => setIsGlobeReady(true)}
            hexPolygonsData={countries.features}
            hexPolygonResolution={3}
            hexPolygonMargin={0.4}
            hexPolygonColor={() => "rgba(255,255,255,.9)"}
            pointsData={pointsData}
            pointLat="lat"
            pointLng="lng"
            pointColor={() => "#60D6F0"}
            pointAltitude={0.02}
            pointRadius={0.7}
            onPointHover={(point) => {
              if (isMobile) return;
              setHoveredPoint(point as FinancialEntity | null);
              if (globeRef.current) {
                globeRef.current.controls().autoRotate = !point;
              }
            }}
          />
          {isMobile && (
            <div className="absolute inset-0" style={{touchAction: "pan-y"}}></div>
          )}
        </div>

        {hoveredPoint && (
          <div
            className="absolute z-20 flex flex-col items-center bg-[#09090b]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 text-white shadow-[0_0_40px_rgba(0,0,0,0.8)] min-w-[260px] max-w-[300px]"
            style={tooltipStyle}
          >
            {/* 1. Circular Logo */}
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mb-3 shadow-lg overflow-hidden">
              <img
                src={hoveredPoint.logo}
                alt={hoveredPoint.acronym}
                className="w-full h-full object-contain p-1.5"
                // Fallback to auto-generated initials if the logo image path is broken/missing
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    `https://ui-avatars.com/api/?name=${hoveredPoint.acronym}&background=fff&color=000&font-size=0.33`;
                }}
              />
            </div>

            {/* 2. Acronym (e.g., FINRA) */}
            <span className="text-[11px] text-gray-400 font-medium tracking-widest mb-1.5 uppercase">
              {hoveredPoint.acronym}
            </span>

            {/* 3. Full Name */}
            <h3 className="text-base font-bold text-center leading-snug mb-3 text-gray-100">
              {hoveredPoint.fullName}
            </h3>

            {/* 4. Asset Class (e.g., Bonds) */}
            <span className="text-xs text-gray-300 font-medium tracking-wide mb-3">
              {hoveredPoint.assetClass}
            </span>

            {/* 5. Country & Flag */}
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">
                {hoveredPoint.country}
              </span>
              <span className="text-base leading-none shadow-sm drop-shadow-md">
                {hoveredPoint.flag}
              </span>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default GlobeComponent;
