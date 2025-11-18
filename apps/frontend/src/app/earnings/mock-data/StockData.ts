export interface StockCard {
  id: string;
  ticker: string;
  companyName: string;
  status: 'Before Open' | 'After Close' | 'During Market';
  color: string;
  country: string;
  marketCap: 'Large Cap' | 'Mid Cap' | 'Small Cap' | 'Micro Cap';
}

export interface DayData {
  date: number;
  day: string;
  stocks: StockCard[];
}

// Generate earnings data for a given week
export const generateEarningsDataForWeek = (startDate: Date): DayData[] => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekData: DayData[] = [];
  
  // Get Monday of the week
  const monday = new Date(startDate);
  const dayOfWeek = monday.getDay();
  const diff = monday.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
  monday.setDate(diff);
  
  // All possible stocks with their properties
  const allStocks: StockCard[] = [
    { id: '1', ticker: 'MT', companyName: 'MTRJ', status: 'Before Open', color: '#4CAF50', country: 'USA', marketCap: 'Large Cap' },
    { id: '2', ticker: 'BV', companyName: 'BVGF', status: 'Before Open', color: '#F44336', country: 'USA', marketCap: 'Mid Cap' },
    { id: '3', ticker: 'MG', companyName: 'MGRB', status: 'Before Open', color: '#4CAF50', country: 'Japan', marketCap: 'Large Cap' },
    { id: '4', ticker: 'YB', companyName: 'YBRNABD', status: 'Before Open', color: '#FF9800', country: 'China', marketCap: 'Small Cap' },
    { id: '5', ticker: 'MTRJT', companyName: 'MTRJT', status: 'Before Open', color: '#9C27B0', country: 'Japan', marketCap: 'Mid Cap' },
    { id: '6', ticker: 'AP', companyName: 'APOLH', status: 'Before Open', color: '#E91E63', country: 'USA', marketCap: 'Large Cap' },
    { id: '7', ticker: 'IF', companyName: 'IFCTF', status: 'Before Open', color: '#FF9800', country: 'UK', marketCap: 'Mid Cap' },
    { id: '8', ticker: 'RY', companyName: 'RYLTP', status: 'Before Open', color: '#9C27B0', country: 'UK', marketCap: 'Large Cap' },
    { id: '9', ticker: 'CL', companyName: 'CLPRF', status: 'Before Open', color: '#FF9800', country: 'USA', marketCap: 'Small Cap' },
    { id: '10', ticker: 'GR', companyName: 'GRICV', status: 'Before Open', color: '#9C27B0', country: 'Germany', marketCap: 'Mid Cap' },
    { id: '11', ticker: 'TOYOT', companyName: 'TOYOT', status: 'Before Open', color: '#FFC107', country: 'Japan', marketCap: 'Large Cap' },
    { id: '12', ticker: 'TM', companyName: 'TM', status: 'Before Open', color: '#9C27B0', country: 'Japan', marketCap: 'Large Cap' },
    { id: '13', ticker: 'NV', companyName: 'NVO', status: 'Before Open', color: '#F44336', country: 'Denmark', marketCap: 'Large Cap' },
    { id: '14', ticker: 'MC', companyName: 'MCD', status: 'Before Open', color: '#E91E63', country: 'USA', marketCap: 'Large Cap' },
    { id: '15', ticker: 'MN', companyName: 'MNONF', status: 'Before Open', color: '#E91E63', country: 'USA', marketCap: 'Mid Cap' },
    { id: '16', ticker: 'SM', companyName: 'SMMNY', status: 'Before Open', color: '#FF9800', country: 'Japan', marketCap: 'Small Cap' },
    { id: '17', ticker: 'AZ', companyName: 'AZMCF', status: 'Before Open', color: '#9C27B0', country: 'UK', marketCap: 'Large Cap' },
    { id: '18', ticker: 'AZ', companyName: 'AZNJ', status: 'Before Open', color: '#00BCD4', country: 'UK', marketCap: 'Mid Cap' },
    { id: '19', ticker: 'DB', companyName: 'DBSDF', status: 'Before Open', color: '#FFC107', country: 'Germany', marketCap: 'Large Cap' },
    { id: '20', ticker: 'DB', companyName: 'DBGHY', status: 'Before Open', color: '#4CAF50', country: 'Germany', marketCap: 'Large Cap' },
    { id: '21', ticker: 'CD', companyName: 'CDP', status: 'Before Open', color: '#FFC107', country: 'France', marketCap: 'Mid Cap' },
    { id: '22', ticker: 'IP', companyName: 'IPI', status: 'Before Open', color: '#4CAF50', country: 'USA', marketCap: 'Small Cap' },
    { id: '23', ticker: 'CE', companyName: 'CEG', status: 'Before Open', color: '#00BCD4', country: 'USA', marketCap: 'Large Cap' },
    { id: '24', ticker: 'KK', companyName: 'KKR', status: 'Before Open', color: '#E91E63', country: 'USA', marketCap: 'Large Cap' },
    { id: '25', ticker: 'EN', companyName: 'ENB', status: 'Before Open', color: '#F44336', country: 'Canada', marketCap: 'Large Cap' },
    { id: '26', ticker: 'DU', companyName: 'DUK', status: 'Before Open', color: '#03A9F4', country: 'USA', marketCap: 'Large Cap' },
    { id: '27', ticker: 'MS', companyName: 'MSBHF', status: 'Before Open', color: '#03A9F4', country: 'USA', marketCap: 'Mid Cap' },
    { id: '28', ticker: 'BA', companyName: 'BAM', status: 'Before Open', color: '#03A9F4', country: 'Canada', marketCap: 'Large Cap' },
    { id: '29', ticker: 'SK', companyName: 'SKOREA', status: 'Before Open', color: '#9C27B0', country: 'South Korea', marketCap: 'Large Cap' },
    { id: '30', ticker: 'SK2', companyName: 'SKTECH', status: 'Before Open', color: '#4CAF50', country: 'South Korea', marketCap: 'Mid Cap' },
    { id: '31', ticker: 'CH', companyName: 'CHINA1', status: 'Before Open', color: '#FF9800', country: 'China', marketCap: 'Large Cap' },
    { id: '32', ticker: 'CH2', companyName: 'CHINA2', status: 'Before Open', color: '#F44336', country: 'China', marketCap: 'Mid Cap' },
    { id: '33', ticker: 'JP', companyName: 'JAPAN1', status: 'Before Open', color: '#00BCD4', country: 'Japan', marketCap: 'Small Cap' },
    { id: '34', ticker: 'JP2', companyName: 'JAPAN2', status: 'Before Open', color: '#E91E63', country: 'Japan', marketCap: 'Micro Cap' },
    { id: '35', ticker: 'US', companyName: 'USATECH', status: 'Before Open', color: '#FFC107', country: 'USA', marketCap: 'Large Cap' },
    { id: '36', ticker: 'US2', companyName: 'USAFIN', status: 'Before Open', color: '#9C27B0', country: 'USA', marketCap: 'Mid Cap' },
    { id: '37', ticker: 'UK', companyName: 'UKFIN', status: 'Before Open', color: '#4CAF50', country: 'UK', marketCap: 'Large Cap' },
    { id: '38', ticker: 'DE', companyName: 'GERMANY', status: 'Before Open', color: '#FF9800', country: 'Germany', marketCap: 'Large Cap' },
    { id: '39', ticker: 'DE2', companyName: 'GERMANY2', status: 'Before Open', color: '#03A9F4', country: 'Germany', marketCap: 'Mid Cap' },
    { id: '40', ticker: 'KR', companyName: 'KOREA', status: 'Before Open', color: '#E91E63', country: 'South Korea', marketCap: 'Small Cap' },
  ];
  
  // Distribute stocks across the week (Mon-Fri) - shuffle and distribute
  const shuffledStocks = [...allStocks].sort(() => Math.random() - 0.5);
  const stocksPerDay = [6, 6, 6, 6, 6]; // 6 stocks per day
  
  for (let i = 0; i < 5; i++) {
    const currentDate = new Date(monday);
    currentDate.setDate(monday.getDate() + i);
    const date = currentDate.getDate();
    const day = days[currentDate.getDay()];
    
    const startIdx = i * stocksPerDay[i];
    const dayStocks = shuffledStocks.slice(startIdx, startIdx + stocksPerDay[i]);
    
    weekData.push({
      date,
      day,
      stocks: dayStocks,
    });
  }
  
  return weekData;
};

// Default data for initial render
export const defaultEarningsData = generateEarningsDataForWeek(new Date());

