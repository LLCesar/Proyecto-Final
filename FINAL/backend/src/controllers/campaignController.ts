import { Response } from 'express';
import { Campaign } from '../models/Campaign';
import { Candidate } from '../models/Candidate';
import { Vote } from '../models/Vote';
import { AuthRequest } from '../middleware/auth';

export const getAllCampaigns = async (req: AuthRequest, res: Response) => {
  try {
    const campaigns = await Campaign.find().sort({ createdAt: -1 });

    // Obtener candidatos y votos para cada campaña
    const campaignsWithDetails = await Promise.all(
      campaigns.map(async (campaign) => {
        const candidates = await Candidate.find({ campaignId: campaign._id });
        
        // Contar votos por candidato
        const candidatesWithVotes = await Promise.all(
          candidates.map(async (candidate) => {
            const voteCount = await Vote.countDocuments({
              campaignId: campaign._id,
              candidateId: candidate._id
            });
            
            return {
              ...candidate.toObject(),
              voteCount
            };
          })
        );

        // Verificar si el usuario ya votó en esta campaña
        const userVotes = req.user ? await Vote.find({
          userId: req.user.id,
          campaignId: campaign._id
        }).countDocuments() : 0;

        const totalVotes = await Vote.countDocuments({ campaignId: campaign._id });

        return {
          ...campaign.toObject(),
          candidates: candidatesWithVotes,
          totalVotes,
          userHasVoted: userVotes >= campaign.votesPerCampaign,
          userVotesUsed: userVotes
        };
      })
    );

    res.json({
      success: true,
      campaigns: campaignsWithDetails
    });

  } catch (error) {
    console.error('Error al obtener campañas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener campañas'
    });
  }
};

export const getCampaignById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const campaign = await Campaign.findById(id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaña no encontrada'
      });
    }

    const candidates = await Candidate.find({ campaignId: campaign._id });

    const candidatesWithVotes = await Promise.all(
      candidates.map(async (candidate) => {
        const voteCount = await Vote.countDocuments({
          campaignId: campaign._id,
          candidateId: candidate._id
        });
        
        return {
          ...candidate.toObject(),
          voteCount
        };
      })
    );

    const userVotes = req.user ? await Vote.find({
      userId: req.user.id,
      campaignId: campaign._id
    }).countDocuments() : 0;

    const totalVotes = await Vote.countDocuments({ campaignId: campaign._id });

    res.json({
      success: true,
      campaign: {
        ...campaign.toObject(),
        candidates: candidatesWithVotes,
        totalVotes,
        userHasVoted: userVotes >= campaign.votesPerCampaign,
        userVotesUsed: userVotes
      }
    });

  } catch (error) {
    console.error('Error al obtener campaña:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener campaña'
    });
  }
};