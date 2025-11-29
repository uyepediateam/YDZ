import { Channel } from '@/types';

export interface ProfitCalculationResult {
  netRevenue: number;
  profit: number;
  marginPercent: number;
  fees: {
    marketplaceFee: number;
    flatFee: number;
    adsFee: number;
    withdrawalFee: number;
    tax: number;
  };
}

export function calculateProfit(
  soldPrice: number,
  modalPrice: number,
  channel: Channel
): ProfitCalculationResult {
  const mktFee = (soldPrice * channel.marketplace_fee_percent) / 100;
  const adsFee = (soldPrice * channel.ads_fee_percent) / 100;
  const tax = (soldPrice * channel.tax_percent) / 100;

  const totalDeductions =
    mktFee +
    channel.flat_fee +
    adsFee +
    channel.withdrawal_fee +
    tax;

  const netRevenue = soldPrice - totalDeductions;
  const profit = netRevenue - modalPrice;
  const marginPercent = modalPrice > 0 ? (profit / modalPrice) * 100 : 0;

  return {
    netRevenue,
    profit,
    marginPercent,
    fees: {
      marketplaceFee: mktFee,
      flatFee: channel.flat_fee,
      adsFee: adsFee,
      withdrawalFee: channel.withdrawal_fee,
      tax: tax
    }
  };
}
