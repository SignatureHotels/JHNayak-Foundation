export const useLoadingFallbackPageStyles = () => {
  return {
    container: (minHeight: string | number) => ({
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: minHeight,
      width: '100%',
    }),
  };
};

