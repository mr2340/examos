const AppError = require('../utils/AppError');

/**
 * Generate a presigned URL or video ID for Bunny.net Stream
 * If API keys are not present in .env, it mocks the response so development can continue.
 */
exports.createVideo = async (req, res, next) => {
  try {
    const { title } = req.body;
    const libraryId = process.env.BUNNY_LIBRARY_ID;
    const apiKey = process.env.BUNNY_API_KEY;

    if (!libraryId || !apiKey) {
      // Mock mode for local dev without keys
      return res.status(200).json({
        status: 'success',
        mock: true,
        data: {
          videoId: `mock-bunny-id-${Date.now()}`,
          uploadUrl: `http://localhost:${process.env.PORT || 5000}/api/bunny/mock-upload`,
        }
      });
    }

    // Actual Bunny.net API call
    const response = await fetch(`https://video.bunnycdn.com/library/${libraryId}/videos`, {
      method: 'POST',
      headers: {
        'AccessKey': apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title: title || 'New Lesson Video' })
    });

    if (!response.ok) {
      return next(new AppError('Failed to create video on Bunny.net', 500));
    }

    const data = await response.json();
    
    // The upload URL is specific to Bunny
    res.status(200).json({
      status: 'success',
      data: {
        videoId: data.guid,
        // The frontend would use this ID to make a PUT request to upload the actual file
      }
    });

  } catch (error) {
    next(new AppError(error.message, 500));
  }
};

exports.mockUpload = async (req, res, next) => {
  // Mock endpoint to simulate successful upload from frontend
  res.status(200).json({
    status: 'success',
    message: 'Mock video uploaded successfully'
  });
};

// @desc    Handle Bunny.net webhook for encoding completion
// @route   POST /api/bunny/webhook
// @access  Public
exports.bunnyWebhook = async (req, res, next) => {
  try {
    const { VideoGuid, Status } = req.body;
    
    // Status 3 is usually 'Finished' in Bunny Stream
    if (VideoGuid && Status === 3) {
      const prisma = require('../config/db');
      await prisma.videoMetadata.updateMany({
        where: { bunnyVideoId: VideoGuid },
        data: { status: 'READY' }
      });
      console.log(`[Bunny] Video ${VideoGuid} marked as READY`);
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('Bunny Webhook Error:', error.message);
    res.status(500).send('Internal Server Error');
  }
};
