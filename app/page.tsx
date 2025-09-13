// page.tsx
"use client";
import React, { useState, useEffect, useRef } from "react";
import AudioAnimationOrb from "@/components/audioAnimationOrb"; // Import the standalone component
import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa6";
import { WavyBackground } from "@/components/ui/wavy-background";
import { AudioWaveform } from 'lucide-react';


export default function Home() {
    const [isListening, setIsListening] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [audioLevel, setAudioLevel] = useState(0.2);
    const [hasPermission, setHasPermission] = useState(false);

    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const micStreamRef = useRef<MediaStream | null>(null);
    const animationFrameRef = useRef<number | null>(null);

    // Cleanup function
    const cleanup = () => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
        }
        if (micStreamRef.current) {
            micStreamRef.current.getTracks().forEach(track => track.stop());
            micStreamRef.current = null;
        }
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            audioContextRef.current.close().then(() => {
                audioContextRef.current = null;
            });
        }
        analyserRef.current = null;
    };

    // Start listening to microphone
    const startListening = async () => {
        try {
            setIsConnecting(true);

            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            micStreamRef.current = stream;

            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            audioContextRef.current = audioContext;

            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 512;
            analyser.smoothingTimeConstant = 0.7;
            analyserRef.current = analyser; // Analyser is created here

            const source = audioContext.createMediaStreamSource(stream);
            source.connect(analyser);

            const dataArray = new Uint8Array(analyser.frequencyBinCount);

            const updateLevel = () => {
                if (!analyserRef.current) return;

                analyserRef.current.getByteFrequencyData(dataArray);

                let sum = 0;
                for (let i = 0; i < dataArray.length; i++) {
                    sum += dataArray[i] * dataArray[i];
                }
                const rms = Math.sqrt(sum / dataArray.length);
                const normalizedLevel = Math.min(1, (rms / 128) * 2);
                setAudioLevel(normalizedLevel);

                animationFrameRef.current = requestAnimationFrame(updateLevel);
            };

            updateLevel();
            setIsListening(true);
            setHasPermission(true);
            setIsConnecting(false);

        } catch (error) {
            console.error("Error accessing microphone:", error);
            setIsConnecting(false);
            alert("Could not access microphone. Please check your permissions.");
        }
    };

    // Stop listening
    const stopListening = () => {
        cleanup();
        setIsListening(false);
        setAudioLevel(0.2);
    };

    // Idle animation for the background glow
    useEffect(() => {
        if (!isListening && !isConnecting) {
            const interval = setInterval(() => {
                const time = Date.now() * 0.001;
                const level = 0.2 + Math.sin(time) * 0.1 + Math.sin(time * 1.5) * 0.05;
                setAudioLevel(level);
            }, 50);
            return () => clearInterval(interval);
        }
    }, [isListening, isConnecting]);

    // Cleanup on unmount
    useEffect(() => {
        return cleanup;
    }, []);

    return (
        <WavyBackground
            className="max-w-full mx-auto"
            containerClassName="min-h-screen"
            colors={["#38bdf8", "#818cf8", "#c084fc", "#e879f9", "#22d3ee"]}
            waveWidth={20}
            backgroundFill="black"
            blur={10}
            speed="fast"
            waveOpacity={0.5}
            z={-5}
        >

            <div style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "100vh",
                overflow: "hidden",

                gap: "180px",
                zIndex: 10
            }}>
                <div style={{
                    marginTop: "250px",
                }}>
                    {/* Pass the analyser node to the orb component */}

                    <AudioAnimationOrb
                        width={500}
                        height={250}
                        animationSensitivity={3}
                        showOrb={true}
                        analyser={analyserRef.current}
                    >
                        {/*<div*/}
                        {/*    style={{*/}
                        {/*        width: 250,*/}
                        {/*        height: 250,*/}
                        {/*        background: isListening*/}
                        {/*            ? `radial-gradient(circle, rgba(59, 130, 246, ${0.2 + audioLevel * 0.3}) 0%, transparent 65%)` // Adjusted gradient for better blur*/}
                        {/*            : "radial-gradient(circle, rgba(168, 85, 247, 0.15) 0%, transparent 65%)",*/}
                        {/*        borderRadius: "100%",*/}
                        {/*        display: "flex",*/}
                        {/*        justifyContent: "center",*/}
                        {/*        alignItems: "center",*/}
                        {/*        transition: "all 0.3s ease",*/}
                        {/*        animation: isListening ? "pulse 2s infinite" : "gentlePulse 3s infinite",*/}
                        {/*        position: "absolute",*/}
                        {/*        top: "50%",*/}
                        {/*        left: "50%",*/}
                        {/*        filter: 'blur(50px)',*/}
                        {/*        transform: `translate(-50%, -50%) scale(${1 + audioLevel * 0.15})`,*/}
                        {/*        pointerEvents: "none",*/}
                        {/*    }}*/}

                        {/*/>*/}
                        <div
                            className="shadoworb"
                            style={{
                                width: 300,
                                height: 300,
                                position: "absolute",
                                top: "50%",
                                borderRadius: "100%",
                                left: "50%",
                                transform: 'translate(-50%, -50%)',
                                background: 'radial-gradient(circle, #000000 60%, transparent 100%)',
                                filter: 'blur(25px)',
                            }}
                        />
                    </AudioAnimationOrb>
                </div>

                {/* Control Button */}
                <button
                    onClick={() => {
                        if (!isListening && !isConnecting) {
                            startListening();
                        } else if (isListening) {
                            stopListening();
                        }
                    }}
                    disabled={isConnecting}
                    className="group"
                    style={{
                        position: "relative",
                        width: "64px",
                        height: "64px",
                        borderRadius: "100%",
                        border: "none",
                        backgroundColor: "transparent",
                        cursor: isConnecting ? "wait" : "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: 0,
                        overflow: "hidden",
                        transition: "transform 0.2s ease",
                        opacity: isConnecting ? 0.7 : 1,
                    }}
                    onMouseEnter={(e) => {
                        if (!isConnecting) {
                            e.currentTarget.style.transform = "scale(1.05)";
                        }
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                    }}
                >
                    {/* Gradient border */}
                    <div
                        style={{
                            position: "absolute",
                            inset: 0,
                            borderRadius: "100%",
                            padding: "2px",
                            background: isListening
                                ? "linear-gradient(45deg, #60a5fa, #a78bfa, #c084fc)" // Use this instead of the red gradient
                                : isConnecting
                                    ? "linear-gradient(45deg, #fbbf24, #f59e0b)"
                                    : "linear-gradient(45deg, #60a5fa, #a78bfa, #c084fc)",
                            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                            WebkitMaskComposite: "xor",
                            maskComposite: "exclude",
                            animation: isConnecting ? "rotate 1s linear infinite" : "rotate 3s linear infinite",
                        }}
                    />

                    {/* Inner button */}
                    <div
                        style={{
                            position: "absolute",
                            inset: "2px",
                            borderRadius: "100%",
                            background: isListening
                                ? "rgba(139, 92, 246, 0.1)" // Use this instead of the red rgba
                                : isConnecting
                                    ? "rgba(251, 191, 36, 0.1)"
                                    : "rgba(139, 92, 246, 0.1)",
                            backdropFilter: "blur(20px)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition: "background 0.3s ease",
                        }}

                    >
                        <div style={{
                            // Sets the icon/spinner color to white for listening/connecting states
                            color: isListening || isConnecting ? "#FFFFFF" : "#a78bfa",
                            transition: "color 0.3s ease",
                        }}>
                            {isConnecting ? (
                                <div style={{
                                    width: "24px",
                                    height: "24px",
                                    // 'currentColor' makes the border inherit the parent's white color
                                    border: "2px solid currentColor",
                                    borderTopColor: "transparent",
                                    borderRadius: "50%",
                                    animation: "spin 0.6s linear infinite"
                                }}/>
                            ) : (
                                // This handles both the 'isListening' and default states
                                <AudioWaveform style={{ width: "24px", height: "24px" }} />
                            )}
                        </div>
                    </div>

                    {/* Hover glow */}
                    {/*<div*/}
                    {/*    className="group-hover:opacity-100"*/}
                    {/*    style={{*/}
                    {/*        position: "absolute",*/}
                    {/*        inset: "-20px",*/}
                    {/*        borderRadius: "100%",*/}
                    {/*        background: isListening*/}
                    {/*            ? "radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, transparent 70%)" // Use this instead of the red glow*/}
                    {/*            : isConnecting*/}
                    {/*                ? "radial-gradient(circle, rgba(251, 191, 36, 0.4) 0%, transparent 70%)"*/}
                    {/*                : "radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, transparent 70%)",*/}
                    {/*        opacity: 0,*/}
                    {/*        transition: "opacity 0.3s ease",*/}
                    {/*        pointerEvents: "none",*/}
                    {/*        filter: "blur(20px)",*/}
                    {/*    }}*/}
                    {/*/>*/}
                </button>
            </div>

            {/* CSS Animations */}
            <style jsx>{`
                @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.8; } }
                @keyframes gentlePulse { 0%, 100% { opacity: 0.8; } 50% { opacity: 0.6; } }
                @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </WavyBackground>
    );
}