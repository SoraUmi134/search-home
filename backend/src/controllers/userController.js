const { User } = require('../models');

// デバイス登録
async function registerDevice(req, res) {
  try {
    const { deviceToken, deviceType } = req.body;

    if (!deviceToken || !deviceType) {
      return res.status(400).json({
        error: 'deviceTokenとdeviceTypeは必須です'
      });
    }

    // 既存のユーザーを検索、なければ作成
    let user = await User.findOne({ where: { deviceToken } });

    if (user) {
      // 既存ユーザーの更新
      await user.update({
        deviceType,
        isActive: true,
        lastActiveAt: new Date()
      });
    } else {
      // 新規ユーザー作成
      user = await User.create({
        deviceToken,
        deviceType
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        deviceType: user.deviceType
      }
    });
  } catch (error) {
    console.error('デバイス登録エラー:', error);
    return res.status(500).json({
      error: 'デバイスの登録に失敗しました'
    });
  }
}

// デバイス無効化
async function deactivateDevice(req, res) {
  try {
    const { userId } = req.params;

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({ error: 'ユーザーが見つかりません' });
    }

    await user.update({ isActive: false });

    return res.status(200).json({
      success: true,
      message: 'デバイスを無効化しました'
    });
  } catch (error) {
    console.error('デバイス無効化エラー:', error);
    return res.status(500).json({
      error: 'デバイスの無効化に失敗しました'
    });
  }
}

module.exports = {
  registerDevice,
  deactivateDevice
};
