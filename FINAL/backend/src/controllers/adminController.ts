import { Response } from 'express';
import { Campaign } from '../models/Campaign';
import { Candidate } from '../models/Candidate';
import { Vote } from '../models/Vote';
import { User } from '../models/User';
import { AuthRequest } from '../middleware/auth';

// CAMPAÑAS
export const createCampaign = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, votesPerCampaign, startDate, endDate } = req.body;

    // Validaciones
    if (!title || !description || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Todos los campos son obligatorios'
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end <= start) {
      return res.status(400).json({
        success: false,
        message: 'La fecha de finalización debe ser posterior a la de inicio'
      });
    }

    const campaign = new Campaign({
      title,
      description,
      votesPerCampaign: votesPerCampaign || 1,
      startDate: start,
      endDate: end,
      status: 'disabled'
    });

    await campaign.save();

    res.status(201).json({
      success: true,
      message: 'Campaña creada exitosamente',
      campaign
    });

  } catch (error) {
    console.error('Error al crear campaña:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear campaña'
    });
  }
};

export const updateCampaign = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, votesPerCampaign, startDate, endDate, status } = req.body;

    const campaign = await Campaign.findById(id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaña no encontrada'
      });
    }

    // Actualizar campos
    if (title) campaign.title = title;
    if (description) campaign.description = description;
    if (votesPerCampaign) campaign.votesPerCampaign = votesPerCampaign;
    if (startDate) campaign.startDate = new Date(startDate);
    if (endDate) campaign.endDate = new Date(endDate);
    if (status) campaign.status = status;

    await campaign.save();

    res.json({
      success: true,
      message: 'Campaña actualizada exitosamente',
      campaign
    });

  } catch (error) {
    console.error('Error al actualizar campaña:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar campaña'
    });
  }
};

export const deleteCampaign = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const campaign = await Campaign.findById(id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaña no encontrada'
      });
    }

    // Eliminar todos los candidatos asociados
    await Candidate.deleteMany({ campaignId: id });

    // Eliminar todos los votos asociados
    await Vote.deleteMany({ campaignId: id });

    // Eliminar la campaña
    await Campaign.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Campaña eliminada exitosamente'
    });

  } catch (error) {
    console.error('Error al eliminar campaña:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar campaña'
    });
  }
};

export const toggleCampaignStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['enabled', 'disabled', 'finished'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Estado inválido'
      });
    }

    const campaign = await Campaign.findById(id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaña no encontrada'
      });
    }

    campaign.status = status;
    await campaign.save();

    res.json({
      success: true,
      message: `Campaña ${status === 'enabled' ? 'habilitada' : status === 'disabled' ? 'deshabilitada' : 'finalizada'}`,
      campaign
    });

  } catch (error) {
    console.error('Error al cambiar estado de campaña:', error);
    res.status(500).json({
      success: false,
      message: 'Error al cambiar estado de campaña'
    });
  }
};

// CANDIDATOS
export const createCandidate = async (req: AuthRequest, res: Response) => {
  try {
    const { name, position, biography, photoUrl, campaignId } = req.body;

    if (!name || !position || !biography || !campaignId) {
      return res.status(400).json({
        success: false,
        message: 'Todos los campos son obligatorios'
      });
    }

    // Verificar que la campaña existe
    const campaign = await Campaign.findById(campaignId);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaña no encontrada'
      });
    }

    const candidate = new Candidate({
      name,
      position,
      biography,
      photoUrl: photoUrl || '',
      campaignId
    });

    await candidate.save();

    res.status(201).json({
      success: true,
      message: 'Candidato creado exitosamente',
      candidate
    });

  } catch (error) {
    console.error('Error al crear candidato:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear candidato'
    });
  }
};

export const updateCandidate = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, position, biography, photoUrl } = req.body;

    const candidate = await Candidate.findById(id);

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidato no encontrado'
      });
    }

    if (name) candidate.name = name;
    if (position) candidate.position = position;
    if (biography) candidate.biography = biography;
    if (photoUrl !== undefined) candidate.photoUrl = photoUrl;

    await candidate.save();

    res.json({
      success: true,
      message: 'Candidato actualizado exitosamente',
      candidate
    });

  } catch (error) {
    console.error('Error al actualizar candidato:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar candidato'
    });
  }
};

export const deleteCandidate = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const candidate = await Candidate.findById(id);

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidato no encontrado'
      });
    }

    // Eliminar votos asociados al candidato
    await Vote.deleteMany({ candidateId: id });

    await Candidate.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Candidato eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error al eliminar candidato:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar candidato'
    });
  }
};

export const getCandidatesByCampaign = async (req: AuthRequest, res: Response) => {
  try {
    const { campaignId } = req.params;

    const candidates = await Candidate.find({ campaignId });

    res.json({
      success: true,
      candidates
    });

  } catch (error) {
    console.error('Error al obtener candidatos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener candidatos'
    });
  }
};

// REPORTES
export const getGeneralReport = async (req: AuthRequest, res: Response) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'voter' });
    const totalCampaigns = await Campaign.countDocuments();
    const activeCampaigns = await Campaign.countDocuments({ status: 'enabled' });
    const totalVotes = await Vote.countDocuments();

    const campaigns = await Campaign.find().sort({ createdAt: -1 });

    const campaignsReport = await Promise.all(
      campaigns.map(async (campaign) => {
        const candidates = await Candidate.find({ campaignId: campaign._id });
        const campaignVotes = await Vote.countDocuments({ campaignId: campaign._id });
        
        const candidatesWithVotes = await Promise.all(
          candidates.map(async (candidate) => {
            const voteCount = await Vote.countDocuments({
              campaignId: campaign._id,
              candidateId: candidate._id
            });
            
            return {
              id: candidate._id,
              name: candidate.name,
              position: candidate.position,
              votes: voteCount,
              percentage: campaignVotes > 0 ? ((voteCount / campaignVotes) * 100).toFixed(2) : '0.00'
            };
          })
        );

        // Ordenar candidatos por votos
        candidatesWithVotes.sort((a, b) => b.votes - a.votes);

        const uniqueVoters = await Vote.distinct('userId', { campaignId: campaign._id });

        return {
          id: campaign._id,
          title: campaign.title,
          description: campaign.description,
          status: campaign.status,
          startDate: campaign.startDate,
          endDate: campaign.endDate,
          votesPerCampaign: campaign.votesPerCampaign,
          totalVotes: campaignVotes,
          uniqueVoters: uniqueVoters.length,
          participationRate: totalUsers > 0 ? ((uniqueVoters.length / totalUsers) * 100).toFixed(2) : '0.00',
          candidates: candidatesWithVotes,
          winner: candidatesWithVotes[0] || null
        };
      })
    );

    res.json({
      success: true,
      report: {
        overview: {
          totalUsers,
          totalCampaigns,
          activeCampaigns,
          totalVotes
        },
        campaigns: campaignsReport
      }
    });

  } catch (error) {
    console.error('Error al generar reporte:', error);
    res.status(500).json({
      success: false,
      message: 'Error al generar reporte'
    });
  }
};

export const getCampaignReport = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const campaign = await Campaign.findById(id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaña no encontrada'
      });
    }

    const candidates = await Candidate.find({ campaignId: id });
    const totalVotes = await Vote.countDocuments({ campaignId: id });
    const uniqueVoters = await Vote.distinct('userId', { campaignId: id });

    const candidatesWithVotes = await Promise.all(
      candidates.map(async (candidate) => {
        const voteCount = await Vote.countDocuments({
          campaignId: id,
          candidateId: candidate._id
        });
        
        const votes = await Vote.find({
          campaignId: id,
          candidateId: candidate._id
        }).populate('userId', 'fullName collegiateNumber');

        return {
          id: candidate._id,
          name: candidate.name,
          position: candidate.position,
          biography: candidate.biography,
          votes: voteCount,
          percentage: totalVotes > 0 ? ((voteCount / totalVotes) * 100).toFixed(2) : '0.00',
          voters: votes.map(v => ({
            name: (v.userId as any).fullName,
            collegiateNumber: (v.userId as any).collegiateNumber,
            votedAt: v.votedAt
          }))
        };
      })
    );

    candidatesWithVotes.sort((a, b) => b.votes - a.votes);

    res.json({
      success: true,
      report: {
        campaign: {
          id: campaign._id,
          title: campaign.title,
          description: campaign.description,
          status: campaign.status,
          startDate: campaign.startDate,
          endDate: campaign.endDate,
          votesPerCampaign: campaign.votesPerCampaign
        },
        statistics: {
          totalVotes,
          uniqueVoters: uniqueVoters.length,
          totalCandidates: candidates.length
        },
        candidates: candidatesWithVotes,
        winner: candidatesWithVotes[0] || null
      }
    });

  } catch (error) {
    console.error('Error al generar reporte de campaña:', error);
    res.status(500).json({
      success: false,
      message: 'Error al generar reporte'
    });
  }
};