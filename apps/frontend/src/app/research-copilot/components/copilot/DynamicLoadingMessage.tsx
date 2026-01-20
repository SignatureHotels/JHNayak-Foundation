import { useState, useEffect } from 'react';
import { Typography, Fade, Box } from '@mui/material';

interface DynamicLoadingMessageProps {
    messages: string[];
    interval?: number;
    variant?: 'body1' | 'body2' | 'caption';
    sx?: any;
}

const DynamicLoadingMessage = ({
    messages,
    interval = 5000,
    variant = 'body1',
    sx = {},
}: DynamicLoadingMessageProps) => {
    const [index, setIndex] = useState(0);
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        if (messages.length <= 1) return;

        const timer = setInterval(() => {
            setIndex((prevIndex) => {
                if (prevIndex < messages.length - 1) {
                    setVisible(false);
                    setTimeout(() => {
                        setIndex(prevIndex + 1);
                        setVisible(true);
                    }, 500);
                    return prevIndex; // State will be updated in timeout
                }
                clearInterval(timer);
                return prevIndex;
            });
        }, interval);

        return () => clearInterval(timer);
    }, [messages, interval]);

    return (
        <Box sx={{ minHeight: '1.5em', display: 'flex', alignItems: 'center', ...sx }}>
            <Fade in={visible} timeout={500}>
                <Typography variant={variant} sx={{ color: 'inherit' }}>
                    {messages[index]}
                </Typography>
            </Fade>
        </Box>
    );
};

export default DynamicLoadingMessage;
