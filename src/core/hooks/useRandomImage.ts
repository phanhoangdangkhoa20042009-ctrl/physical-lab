
import { useState, useEffect } from 'react';

// Định nghĩa các chủ đề bạn thích (giống board trên Pinterest)
const THEMES = ['physics', 'galaxy', 'quantum', 'technology', 'laboratory', 'neon-lights'];

export const useRandomImage = (refreshInterval: number = 0) => {
    const [imageUrl, setImageUrl] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(true);

    const fetchImage = async () => {
        setLoading(true);
        try {
            // Cách 1: Dùng Unsplash Source (Đơn giản nhất cho demo)
            // Lưu ý: Unsplash source đôi khi không ổn định, dùng API chuẩn thì tốt hơn.
            // Ở đây tôi dùng Lorem Picsum + Seed ngẫu nhiên để giả lập

            const randomSeed = Math.floor(Math.random() * 1000);
            const randomTheme = THEMES[Math.floor(Math.random() * THEMES.length)];

            // Nếu muốn dùng Unsplash thật (Cần API Key):
            // const res = await fetch(`https://api.unsplash.com/photos/random?query=${randomTheme}&client_id=YOUR_ACCESS_KEY`);

            // Dùng Unsplash Source (Hack nhẹ - không cần key nhưng chậm hơn):
            // const url = `https://source.unsplash.com/1600x900/?${randomTheme}&sig=${randomSeed}`;
            // THAY ĐỔI ANTIGRAVITY: Unsplash Source đã ngừng hoạt động. Chuyển sang Picsum Photos.
            const url = `https://picsum.photos/seed/${randomSeed}/1600/900`;


            // Kiểm tra xem ảnh có load được không (Pre-load)
            const img = new Image();
            img.src = url;
            img.onload = () => {
                setImageUrl(url);
                setLoading(false);
            };
            img.onerror = () => {
                // Fallback local or placeholder
                console.warn("Lỗi load ảnh picsum");
                setImageUrl('https://via.placeholder.com/1600x900?text=Physics+Background');
                setLoading(false);
            }
        } catch (error) {
            console.error("Lỗi lấy ảnh:", error);
            // Ảnh backup nếu lỗi mạng
            setImageUrl('https://via.placeholder.com/1600x900?text=Physics+Lab');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchImage();

        // Nếu muốn ảnh tự đổi sau mỗi X giây
        if (refreshInterval > 0) {
            const interval = setInterval(fetchImage, refreshInterval);
            return () => clearInterval(interval);
        }
    }, [refreshInterval]);

    return { imageUrl, loading, refetch: fetchImage };
};
