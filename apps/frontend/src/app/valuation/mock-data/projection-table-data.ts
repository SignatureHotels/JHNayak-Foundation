import { ProjectionTableData } from '../utils/types';

export const projectionTableData: ProjectionTableData = {
  rows: [
    {
      metric: 'REVENUE',
      label: 'REVENUE',
      values: {
        '2029': { value: 178000000000, type: 'currency' },
        '2030': { value: null, type: 'empty' },
        '2031': { value: null, type: 'empty' },
        '2032': { value: null, type: 'empty' },
        '2033': { value: null, type: 'empty' },
      },
    },
    {
      metric: 'REV_GROWTH',
      label: 'REV GROWTH',
      values: {
        '2029': { value: null, type: 'empty' },
        '2030': { value: 10, type: 'editable', isEditable: true },
        '2031': { value: 0, type: 'editable', isEditable: true },
        '2032': { value: 0, type: 'editable', isEditable: true },
        '2033': { value: 0, type: 'editable', isEditable: true },
      },
    },
    {
      metric: 'NET_INCOME',
      label: 'NET INCOME',
      values: {
        '2029': { value: 60000000000, type: 'currency' },
        '2030': { value: null, type: 'empty' },
        '2031': { value: null, type: 'empty' },
        '2032': { value: null, type: 'empty' },
        '2033': { value: null, type: 'empty' },
      },
    },
    {
      metric: 'NET_INC_GROWTH',
      label: 'NET INC. GROWTH',
      values: {
        '2029': { value: null, type: 'empty' },
        '2030': { value: 10, type: 'editable', isEditable: true },
        '2031': { value: 0, type: 'editable', isEditable: true },
        '2032': { value: 0, type: 'editable', isEditable: true },
        '2033': { value: 0, type: 'editable', isEditable: true },
      },
    },
    {
      metric: 'NET_INC_MARGINS',
      label: 'NET INC. MARGINS',
      values: {
        '2029': { value: 33, type: 'percentage' },
        '2030': { value: 0, type: 'percentage' },
        '2031': { value: 0, type: 'percentage' },
        '2032': { value: 0, type: 'percentage' },
        '2033': { value: 'NAN', type: 'percentage' }, // NAN%
      },
    },
    {
      metric: 'EPS',
      label: 'EPS',
      values: {
        '2029': { value: 22.5, type: 'currency' },
        '2030': { value: 0, type: 'currency' },
        '2031': { value: 0, type: 'currency' },
        '2032': { value: 0, type: 'currency' },
        '2033': { value: 0, type: 'currency' },
      },
    },
    {
      metric: 'PE_LOW_EST',
      label: 'PE LOW EST.',
      values: {
        '2029': { value: null, type: 'editable', isEditable: true },
        '2030': { value: null, type: 'editable', isEditable: true },
        '2031': { value: null, type: 'editable', isEditable: true },
        '2032': { value: null, type: 'editable', isEditable: true },
        '2033': { value: null, type: 'editable', isEditable: true },
      },
    },
    {
      metric: 'PE_HIGH_EST',
      label: 'PE HIGH EST.',
      values: {
        '2029': { value: null, type: 'editable', isEditable: true },
        '2030': { value: null, type: 'editable', isEditable: true },
        '2031': { value: null, type: 'editable', isEditable: true },
        '2032': { value: null, type: 'editable', isEditable: true },
        '2033': { value: null, type: 'editable', isEditable: true },
      },
    },
    {
      metric: 'SHARE_PRICE_LOW',
      label: 'SHARE PRICE LOW',
      values: {
        '2029': { value: 450, type: 'currency' },
        '2030': { value: 0, type: 'currency' },
        '2031': { value: 0, type: 'currency' },
        '2032': { value: 0, type: 'currency' },
        '2033': { value: 0, type: 'currency' },
      },
    },
    {
      metric: 'SHARE_PRICE_HIGH',
      label: 'SHARE PRICE HIGH',
      values: {
        '2029': { value: 660, type: 'currency' },
        '2030': { value: 0, type: 'currency' },
        '2031': { value: 0, type: 'currency' },
        '2032': { value: 0, type: 'currency' },
        '2033': { value: 0, type: 'currency' },
      },
    },
    {
      metric: 'CAGR_LOW',
      label: 'CAGR LOW',
      values: {
        '2029': { value: null, type: 'empty' },
        '2030': { value: null, type: 'empty' },
        '2031': { value: 5, type: 'percentage' },
        '2032': { value: 0, type: 'percentage' },
        '2033': { value: 0, type: 'percentage' },
      },
    },
    {
      metric: 'CAGR_HIGH',
      label: 'CAGR HIGH',
      values: {
        '2029': { value: null, type: 'empty' },
        '2030': { value: null, type: 'empty' },
        '2031': { value: 28, type: 'percentage' },
        '2032': { value: 25, type: 'percentage' },
        '2033': { value: 22, type: 'percentage' },
      },
    },
  ],
};

