export interface User {
  name: string;
  role: 'tegar' | 'maul' | 'visitor';
  avatarUrl?: string;
}

export interface Memory {
  id: string;
  title: string;
  date: string;
  caption: string;
  uploadDate: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
}

export interface LoveLetter {
  id: string;
  title: string;
  content: string;
  unlockDate: string; // YYYY-MM-DD
  createdAt: string; // YYYY-MM-DD
  sender: string;
}

export interface BackgroundSettings {
  mainBgType: 'pink' | 'custom' | 'black' | 'white';
  mainBgCustomUrl: string;
  loginBgType: 'pink' | 'custom' | 'black' | 'white';
  loginBgCustomUrl: string;
}

export interface BucketListItem {
  id: string;
  title: string;
  description: string;
  category: 'trip' | 'food' | 'date' | 'dream';
  isCompleted: boolean;
  completedDate?: string;
  addedBy: 'tegar' | 'maul';
  createdAt: string;
}

export interface QuizAnswer {
  questionId: string;
  tegarAnswer?: string;
  maulAnswer?: string;
  updatedAt: string;
}

export interface LoveCoupon {
  id: string;
  title: string;
  description: string;
  sender: 'tegar' | 'maul';
  receiver: 'tegar' | 'maul';
  status: 'available' | 'claimed' | 'used';
  claimedDate?: string;
  usedDate?: string;
  iconType: 'hug' | 'food' | 'date' | 'forgive' | 'custom';
  createdAt: string;
}

export interface LoveMoodReaction {
  id: string;
  senderRole: 'tegar' | 'maul';
  type: 'hug' | 'kiss' | 'heart' | 'support' | 'chocolate';
  createdAt: string;
}

export interface LoveMood {
  userRole: 'tegar' | 'maul';
  moodEmoji: string;
  moodName: string;
  note: string;
  updatedAt: string;
  reactions: LoveMoodReaction[];
}

export interface DateProposal {
  id: string;
  title: string;
  description: string;
  proposedDate: string;
  proposedTime: string;
  location: string;
  dresscode?: string;
  creator: 'tegar' | 'maul';
  partner: 'tegar' | 'maul';
  status: 'pending' | 'accepted' | 'declined';
  partnerNote?: string;
  createdAt: string;
  updatedAt: string;
}

