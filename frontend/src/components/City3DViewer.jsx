import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';

const City3DViewer = ({ city }) => {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !city) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb); // Sky blue
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 8, 15);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 1024;
    directionalLight.shadow.mapSize.height = 1024;
    scene.add(directionalLight);

    // Ground
    const groundGeometry = new THREE.PlaneGeometry(50, 50);
    const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x90ee90 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Create buildings based on city type and achievements
    const buildingCount = Math.min(city.achievements?.length || 3, 8);
    const colors = [0xff6b6b, 0x4ecdc4, 0xffd93d, 0x6bcf7f, 0xff8c94, 0xa8dadc, 0x457b9d, 0xf1faee];

    for (let i = 0; i < buildingCount; i++) {
      const height = 2 + (i * 0.5);
      const geometry = new THREE.BoxGeometry(1.5, height, 1.5);
      const material = new THREE.MeshPhongMaterial({ color: colors[i % colors.length] });
      const building = new THREE.Mesh(geometry, material);

      const angle = (i / buildingCount) * Math.PI * 2;
      building.position.x = Math.cos(angle) * 8;
      building.position.z = Math.sin(angle) * 8;
      building.position.y = height / 2;
      building.castShadow = true;
      building.receiveShadow = true;

      scene.add(building);
    }

    // City center marker
    const centerGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.2, 32);
    const centerMaterial = new THREE.MeshPhongMaterial({ color: 0xffd700 });
    const centerMarker = new THREE.Mesh(centerGeometry, centerMaterial);
    centerMarker.position.y = 0.1;
    centerMarker.castShadow = true;
    scene.add(centerMarker);

    // Animation loop
    let animationId;
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      // Rotate buildings
      scene.children.forEach((child, index) => {
        if (child instanceof THREE.Mesh && child !== ground) {
          if (index > 1) { // Skip lights and ground
            child.rotation.y += 0.005;
          }
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    // Handle window resize
    const handleResize = () => {
      if (!containerRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
      if (containerRef.current && renderer.domElement.parentNode === containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [city]);

  return <div ref={containerRef} className="w-full h-96 rounded-lg shadow-lg" />;
};

export default City3DViewer;
