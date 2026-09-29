import User from '../models/User.model.js';
import Package from '../models/Package.model.js';
import { ensureDeskSubscriptionPlans } from '../utils/deskPlans.js';

const PACKAGE_FIELDS = 'name description price features planKey durationDays billingLabel brokerName brokerUrl';

function deskCatalog(packages) {
  const desk = packages.filter((p) => ['coin', 'weekly', 'monthly'].includes(p.planKey));
  return desk.length ? desk : packages;
}

const formatAcademyResponse = (creator, packages) => ({
  creator: {
    _id: creator._id,
    creatorName: creator.creatorName,
    academyCode: creator.academyCode,
  },
  packages,
});

// @desc    Get academy code for creator
// @route   GET /api/academy/code
// @access  Private/Creator
export const getAcademyCode = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user || user.role !== 'creator') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({
      academyCode: user.academyCode,
      creatorName: user.creatorName
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get academy info by code (for subscribers to view before joining)
// @route   GET /api/academy/:code
// @access  Public
export const getAcademyByCode = async (req, res) => {
  try {
    const { code } = req.params;

    const creator = await User.findOne({ 
      academyCode: code.toUpperCase(),
      role: 'creator'
    });

    if (!creator) {
      return res.status(404).json({ message: 'Invalid academy code' });
    }

    // Get creator's packages
    await ensureDeskSubscriptionPlans(creator._id);
    const packages = deskCatalog(
      await Package.find({ creator: creator._id }).select(PACKAGE_FIELDS).sort({ price: 1 })
    );

    res.json(formatAcademyResponse(creator, packages));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in subscriber's academy (creator + packages)
// @route   GET /api/academy/me
// @access  Private/Subscriber
export const getMyAcademy = async (req, res) => {
  try {
    if (req.user.role !== 'subscriber' || !req.user.subscribedTo) {
      return res.status(404).json({ message: 'No academy linked to your account' });
    }

    const creator = await User.findById(req.user.subscribedTo);
    if (!creator) {
      return res.status(404).json({ message: 'Academy not found' });
    }

    await ensureDeskSubscriptionPlans(creator._id);
    const packages = deskCatalog(
      await Package.find({ creator: creator._id }).select(PACKAGE_FIELDS).sort({ price: 1 })
    );

    res.json(formatAcademyResponse(creator, packages));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

