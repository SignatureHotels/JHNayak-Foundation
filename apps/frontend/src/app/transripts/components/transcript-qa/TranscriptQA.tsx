import React, { useState } from 'react';
import { Box, Typography, Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import { mdiPlus, mdiClose } from '@mdi/js';
import Icon from '@mdi/react';
import { useTranscriptQAStyles } from './TranscriptQA.styles';
import { COMPONENT_COLORS } from '../../utils/constants';
import QAPlayer from './QAPlayer';

interface QAItem {
    id: number;
    question: string;
    answer: string;
    duration: string;
    timestamp: string;
}

const MOCK_QA_DATA: QAItem[] = [
    {
        id: 1,
        question: "Could you share the key highlights from this quarter’s financial performance?",
        answer: "This quarter, we achieved strong revenue growth driven primarily by our cardiovascular and orthopedic product lines. We also improved operating efficiency, resulting in a healthier margin compared to last year.",
        duration: "43:00",
        timestamp: "Q&A 1 - 31 April 2025"
    },
    {
        id: 2,
        question: "What can you tell us about the newly launched cardiac stent and how it differs from previous models?",
        answer: "Our new cardiac stent features improved biocompatibility and a more flexible design, allowing for easier deployment in complex vessels.",
        duration: "45:15",
        timestamp: "Q&A 2 - 31 April 2025"
    },
    {
        id: 3,
        question: "Are there any upcoming expansion plans in international markets?",
        answer: "We are actively exploring opportunities in Southeast Asia and Latin America, where we see significant unmet demand for affordable medical devices.",
        duration: "48:30",
        timestamp: "Q&A 3 - 31 April 2025"
    },
    {
        id: 4,
        question: "How much is the company investing in R&D this year?",
        answer: "We have allocated approximately 15% of our annual revenue to R&D to accelerate innovation in our pipeline.",
        duration: "52:10",
        timestamp: "Q&A 4 - 31 April 2025"
    }
];

const TranscriptQA = () => {
    const styles = useTranscriptQAStyles();
    const [expanded, setExpanded] = useState<number | false>(1);

    const handleChange = (panel: number) => (event: React.SyntheticEvent, isExpanded: boolean) => {
        setExpanded(isExpanded ? panel : false);
    };

    return (
        <Box sx={styles.container}>
            {MOCK_QA_DATA.map((item) => {
                const isExpanded = expanded === item.id;
                return (
                    <Accordion
                        key={item.id}
                        expanded={isExpanded}
                        onChange={handleChange(item.id)}
                        sx={styles.accordion}
                    >
                        <AccordionSummary
                            expandIcon={
                                <Icon
                                    path={isExpanded ? mdiClose : mdiPlus}
                                    size={1}
                                    color={COMPONENT_COLORS.TEXT_WHITE}
                                />
                            }
                            sx={styles.summary}
                        >
                            <Typography sx={styles.questionText}>
                                {item.id}. {item.question}
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={styles.details}>
                            <QAPlayer duration={item.duration} />

                            <Typography sx={{ color: COMPONENT_COLORS.TEXT_WHITE, fontSize: '13px', fontWeight: 700, fontFamily: 'Inter' }}>
                                {item.timestamp}
                            </Typography>

                            <Typography sx={styles.answerText}>
                                {item.answer}
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                );
            })}
        </Box>
    );
};

export default TranscriptQA;
