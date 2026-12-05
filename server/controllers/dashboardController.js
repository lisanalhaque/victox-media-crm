const Lead = require('../models/Lead');
const Client = require('../models/Client');
const Campaign = require('../models/Campaign');
const asyncHandler = require('../utils/asyncHandler');
const { LEAD_STATUSES } = require('../config/constants');

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Builds the last 6 month buckets (oldest first) so empty months still show as 0
function lastSixMonths() {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    return { year: date.getFullYear(), month: date.getMonth() + 1, label: MONTH_NAMES[date.getMonth()] };
  });
}

// GET /api/dashboard/stats
// Admin sees agency-wide lead numbers; an executive sees only their own leads.
const getStats = asyncHandler(async (req, res) => {
  const leadScope = req.user.role === 'admin' ? {} : { assignedTo: req.user._id };
  const months = lastSixMonths();
  const sinceDate = new Date(months[0].year, months[0].month - 1, 1);

  // One aggregation with $facet computes every lead number in a single DB round trip
  const [leadStatsResult, totalClients, activeCampaigns] = await Promise.all([
    Lead.aggregate([
      { $match: leadScope },
      {
        $facet: {
          total: [{ $count: 'count' }],
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          byMonth: [
            { $match: { createdAt: { $gte: sinceDate } } },
            {
              $group: {
                _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                count: { $sum: 1 },
              },
            },
          ],
          recent: [
            { $sort: { createdAt: -1 } },
            { $limit: 5 },
            { $project: { name: 1, email: 1, serviceInterested: 1, status: 1, createdAt: 1 } },
          ],
        },
      },
    ]),
    Client.countDocuments(),
    Campaign.countDocuments({ status: 'Active' }),
  ]);

  const leadStats = leadStatsResult[0];
  const totalLeads = leadStats.total[0]?.count || 0;

  // Always return every status (even with 0) so the bar chart is stable
  const statusMap = Object.fromEntries(leadStats.byStatus.map((row) => [row._id, row.count]));
  const leadsByStatus = LEAD_STATUSES.map((status) => ({ status, count: statusMap[status] || 0 }));

  const monthMap = Object.fromEntries(
    leadStats.byMonth.map((row) => [`${row._id.year}-${row._id.month}`, row.count])
  );
  const leadsPerMonth = months.map(({ year, month, label }) => ({
    month: label,
    leads: monthMap[`${year}-${month}`] || 0,
  }));

  const converted = statusMap.Converted || 0;
  const conversionRate = totalLeads ? Number(((converted / totalLeads) * 100).toFixed(1)) : 0;

  res.json({
    success: true,
    data: {
      totals: { totalLeads, activeCampaigns, totalClients, conversionRate },
      leadsByStatus,
      leadsPerMonth,
      recentLeads: leadStats.recent,
    },
  });
});

module.exports = { getStats };
