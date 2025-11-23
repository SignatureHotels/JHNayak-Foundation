import { useState } from 'react';
import { Box } from '@mui/material';
import { reportsData } from '../../mock-data/reports-data';
import { ReportCategory } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import CompanyCard from './CompanyCard';
import ReportCategoryCard from './ReportCategoryCard';

const useReportsCardsStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(1),
      width: '320px',
      maxWidth: '320px',
      flexShrink: 0,
      overflow: 'hidden',
      boxSizing: 'border-box',
    },
  };
};

const ReportsCards = () => {
  const styles = useReportsCardsStyles();
  const [categories, setCategories] = useState<ReportCategory[]>(
    reportsData.categories
  );

  const handleCategoryToggle = (categoryId: string) => {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId ? { ...cat, isExpanded: !cat.isExpanded } : cat
      )
    );
  };

  return (
    <Box sx={styles.container}>
      <CompanyCard company={reportsData.company} />
      {categories.map((category) => (
        <ReportCategoryCard
          key={category.id}
          category={category}
          isExpanded={category.isExpanded || false}
          onToggle={() => handleCategoryToggle(category.id)}
        />
      ))}
    </Box>
  );
};

export default ReportsCards;
