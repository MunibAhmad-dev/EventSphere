import { useEffect, useRef } from "react";
import * as THREE from "three";

const Prism = ({ animationType = "rotate", timeScale = 0.5 }) => {
  const containerRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene setup
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 3;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Create prismatic geometry
    const geometry = new THREE.IcosahedronGeometry(1.5, 4);

    const material = new THREE.MeshPhongMaterial({
      color: 0x6366f1,
      emissive: 0x4f46e5,
      shininess: 100,
      wireframe: false,
      transparent: true,
      opacity: 0.8,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // Add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0xff00ff, 1);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x00ffff, 0.8);
    pointLight2.position.set(-5, -5, 5);
    scene.add(pointLight2);

    // Handle resize
    const handleResize = () => {
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener("resize", handleResize);

    // Animation loop
    const clock = new THREE.Clock();
    const animate = () => {
      rafRef.current = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime() * timeScale;

      if (animationType === "rotate") {
        mesh.rotation.x += 0.003;
        mesh.rotation.y += 0.005;
        mesh.rotation.z += 0.002;
      } else if (animationType === "3drotate") {
        mesh.rotation.x = Math.sin(elapsed * 0.5) * 0.5;
        mesh.rotation.y = elapsed;
        mesh.rotation.z = Math.cos(elapsed * 0.3) * 0.3;
      }

      // Pulse effect
      const pulseScale = 1 + Math.sin(elapsed * 2) * 0.1;
      mesh.scale.set(pulseScale, pulseScale, pulseScale);

      // Color shift
      const hue = ((elapsed * 0.3) % 360) / 360;
      material.color.setHSL(hue, 0.7, 0.5);
      material.emissive.setHSL(hue, 0.8, 0.4);

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      window.removeEventListener("resize", handleResize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [animationType, timeScale]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full"
      style={{ position: "absolute", inset: 0 }}
    />
  );
};

export default Prism;
