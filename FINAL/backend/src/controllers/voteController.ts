import { Response } from 'express';
import { Vote } from '../models/Vote';
import { Campaign } from '../models/Campaign';
import { Candidate } from '../models/Candidate';
import { AuthRequest } from '../middleware/auth';

export const castVote = async (req: AuthRequest, res: Response) => {
  try {
    const { campaignId, candidateId } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no autenticado'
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

    // Verificar que la campaña está habilitada
    if (campaign.status !== 'enabled') {
      return res.status(400).json({
        success: false,
        message: 'La campaña no está habilitada para votación'
      });
    }

    // Verificar que la campaña no ha expirado
    const now = new Date();
    if (now > campaign.endDate) {
      // Actualizar estado de la campaña
      campaign.status = 'finished';
      await campaign.save();

      return res.status(400).json({
        success: false,
        message: 'La campaña ha finalizado'
      });
    }

    if (now < campaign.startDate) {
      return res.status(400).json({
        success: false,
        message: 'La campaña aún no ha iniciado'
      });
    }

    // Verificar que el candidato existe y pertenece a la campaña
    const candidate = await Candidate.findOne({
      _id: candidateId,
      campaignId: campaign._id
    });

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidato no encontrado en esta campaña'
      });
    }

    // Verificar cuántos votos ha emitido el usuario en esta campaña
    const userVotesCount = await Vote.countDocuments({
      userId,
      campaignId
    });

    if (userVotesCount >= campaign.votesPerCampaign) {
      return res.status(400).json({
        success: false,
        message: `Ya ha utilizado todos sus votos disponibles para esta campaña (${campaign.votesPerCampaign})`
      });
    }

    // Verificar que el usuario no haya votado por este candidato
    const existingVote = await Vote.findOne({
      userId,
      campaignId,
      candidateId
    });

    if (existingVote) {
      return res.status(400).json({
        success: false,
        message: 'Ya ha votado por este candidato'
      });
    }

    // Registrar el voto
    const vote = new Vote({
      userId,
      campaignId,
      candidateId
    });

    await vote.save();

    // Obtener votos restantes
    const votesRemaining = campaign.votesPerCampaign - (userVotesCount + 1);

    res.status(201).json({
      success: true,
      message: 'Voto registrado exitosamente',
      votesRemaining
    });

  } catch (error) {
    console.error('Error al registrar voto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar voto'
    });
  }
};

export const getUserVotes = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no autenticado'
      });
    }

    const votes = await Vote.find({ userId })
      .populate('campaignId', 'title')
      .populate('candidateId', 'name position')
      .sort({ votedAt: -1 });

    res.json({
      success: true,
      votes
    });

  } catch (error) {
    console.error('Error al obtener votos del usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener votos'
    });
  }
};
