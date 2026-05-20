import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { hash } from 'argon2';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}
  async create(createUserDto: CreateUserDto) {
    const isUserExits = await this.prisma.users.findUnique({
      where: {
        email: createUserDto.email,
      },
    });

    if (isUserExits) throw new ConflictException('user already exits!');

    const { password, ...user } = createUserDto;
    const hashedPassword = await hash(password);

    return await this.prisma.users.create({
      data: {
        hashedPassword,
        ...user,
        role: 'USER',
      },
    });
  }

  async findAll(query: any = {}) {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = query.search || '';

    const sortBy = query.sortBy || 'createdAt';
    const order = query.order || 'desc';

    const where = search ? {
      OR: [
        { userName: { contains: search, mode: 'insensitive' as any } },
        { email: { contains: search, mode: 'insensitive' as any } },
      ]
    } : {};

    const [users, total] = await Promise.all([
      this.prisma.users.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: order },
        select: {
          userId: true,
          userName: true,
          email: true,
          role: true,
          profilePicture: true,
          isVerified: true,
          userLocation: true,
          status: true,
          createdAt: true,
        },
      }),
      this.prisma.users.count({ where })
    ]);

    return {
      data: users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  findOne(id: number) {
    return this.prisma.users.findUnique({
      where: { userId: id },
    });
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    console.log(`updating user with dto: `, updateUserDto);
    return await this.prisma.users.update({
      where: { userId: id },
      data: { ...updateUserDto },
    });
  }

  async remove(id: number) {
    const user = await this.prisma.users.delete({
      where: { userId: id },
    });

    return {
      id: user.userId,
      name: user.userName,
      email: user.email,
      profile: user.profilePicture,
      role: user.role,
    };
  }

  async findByEmail(email: string) {
    return await this.prisma.users.findUnique({
      where: {
        email,
      },
    });
  }

  async updateRefreshToken(
    hashedRefreshToken: string | null,
    userId: number,
    tokenVersion: number,
  ) {
    await this.prisma.users.update({
      where: {
        userId,
      },
      data: { hashedRefreshToken, tokenversion: tokenVersion },
    });
  }

  async getUserProfile(userId: number) {
    const [
      user,
      totalListings,
      itemsSold,
      itemsBought,
      totalEarnings,
      rating,
      reviewsCount,
    ] = await Promise.all([
      this.prisma.users.findUnique({
        where: {
          userId,
        },
      }),
      this.prisma.product.count({
        where: {
          userId,
          status: 'active',
        },
      }),
      this.prisma.product.count({
        where: {
          userId,
          status: 'sold',
        },
      }),
      this.prisma.exchanges.count({
        where: {
          buyerId: userId,
          status: 'completed',
        },
      }),
      // total earnings
      this.prisma.exchanges.aggregate({
        where: {
          product: {
            userId,
          },
          status: 'completed',
        },
        _sum: {
          agreedPrice: true,
        },
      }),
      // review count
      this.prisma.reviews.count({
        where: {
          revieweduserid: userId,
        },
      }),
      // rattings
      this.prisma.reviews.aggregate({
        where: {
          revieweduserid: userId,
        },
        _avg: {
          rating: true,
        },
      }),
    ]);

    const formatedUser = this.formateUser(user);

    const formatedStats = {
      totalListings: totalListings || 0,
      itemsSold: itemsSold || 0,
      itemsBought: itemsBought || 0,
      totalEarnings: totalEarnings._sum.agreedPrice || 0,
      rating: rating || 0,
      reviewsCount: reviewsCount._avg.rating || 0,
    };

    return {
      user: formatedUser,
      stats: formatedStats,
    };
  }

  async updateUserLocation(body: any, userId: any) {
    const user = await this.update(userId, body);
    return {
      success: true,
      error: false,
      message: `${user.userName} you location is updated successfuly`,
    };
  }

  async updateProfilePicture(userId: number, body: UpdateUserDto) {
    const user = await this.update(userId, body);
    return {
      success: true,
      error: false,
      message: `${user.userName} you profile is updated successfuly`,
    };
  }

  async updateProfile(userId: number, body: UpdateUserDto, id: number) {
    if (userId != id) throw new UnauthorizedException('Invalid request !');
    const user = await this.update(userId, body);
    const formatedUser = this.formateUser(user);
    return formatedUser;
  }

  formateUser(user: any) {
    const formatedUser = {
      id: user?.userId,
      name: user?.userName,
      email: user?.email,
      phone: user?.phoneNumber || '',
      avatar: user?.profilePicture,
      location: user?.userLocation || '',
      latitude: 0,
      longitude: 0,
      userType: 'student',
      coverImage: '',
      joinDate: user?.createdAt || '',
      isVerified: user?.isVerified || false,
      institution: '',
      course: '',
      semester: '',
    };

    return formatedUser;
  }

  async getDashboardStats(userId: number) {
    const [
      itemsForSale,
      itemsSold,
      totalEarnings,
      unreadMessages,
      itemsBought,
      positiveReviews,
    ] = await Promise.all([
      this.prisma.product.count({
        where: {
          userId,
          status: 'active',
        },
      }),
      // items sold
      this.prisma.product.count({
        where: {
          userId,
          status: 'sold',
        },
      }),
      // total earnings
      this.prisma.exchanges.aggregate({
        where: {
          product: {
            userId,
            status: 'sold',
          },
          status: 'completed',
        },
        _sum: {
          agreedPrice: true,
        },
      }),
      // unread Messages
      this.prisma.message.count({
        where: {
          receiverId: userId,
          status: {
            not: 'read',
          },
        },
      }),
      this.prisma.exchanges.count({
        where: {
          buyerId: userId,
          status: 'completed',
        },
      }),
      this.prisma.reviews.count({
        where: {
          revieweduserid: userId,
        },
      }),
    ]);

    return {
      itemsForSale,
      itemsSold,
      totalEarnings: totalEarnings._sum.agreedPrice || 0,
      unreadMessages,
      itemsBought,
      positiveReviews,
    }
  }

  async getAdminStats() {
    const [totalUsers, activeListings, totalSales, totalPurchases] = await Promise.all([
      this.prisma.users.count(),
      this.prisma.product.count({ where: { status: 'active' } }),
      this.prisma.exchanges.aggregate({
        where: { status: 'completed', exchangeType: 'sale' },
        _sum: { agreedPrice: true },
      }),
      this.prisma.exchanges.count({
        where: { status: 'completed', exchangeType: 'sale' },
      }),
    ]);

    return {
      totalUsers,
      activeListings,
      totalSales: totalSales._sum.agreedPrice || 0,
      totalPurchases,
    };
  }

  async getAdminAnalytics() {
    // 1. User & Product Growth (Last 7 months)
    const months = Array.from({length: 7}, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - (6 - i));
      return { month: d.getMonth() + 1, year: d.getFullYear(), name: d.toLocaleString('en-US', { month: 'short' }) };
    });

    const usersCounts: any[] = await this.prisma.$queryRaw`
      SELECT EXTRACT(MONTH FROM created_at) as month, EXTRACT(YEAR FROM created_at) as year, COUNT(*)::int as count
      FROM users
      WHERE created_at >= NOW() - INTERVAL '6 months'
      GROUP BY EXTRACT(YEAR FROM created_at), EXTRACT(MONTH FROM created_at)
    `;

    const productsCounts: any[] = await this.prisma.$queryRaw`
      SELECT EXTRACT(MONTH FROM created_at) as month, EXTRACT(YEAR FROM created_at) as year, COUNT(*)::int as count
      FROM product
      WHERE created_at >= NOW() - INTERVAL '6 months'
      GROUP BY EXTRACT(YEAR FROM created_at), EXTRACT(MONTH FROM created_at)
    `;

    const userActivityData = months.map(m => {
      const u = usersCounts.find(uc => Number(uc.month) === m.month && Number(uc.year) === m.year);
      const p = productsCounts.find(pc => Number(pc.month) === m.month && Number(pc.year) === m.year);
      return {
        name: m.name,
        users: u ? u.count : 0,
        items: p ? p.count : 0
      };
    });

    // 2. Weekly Revenue (Last 7 days, completed sales only)
    const days = Array.from({length: 7}, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return { day: d.getDate(), month: d.getMonth() + 1, year: d.getFullYear(), name: d.toLocaleString('en-US', { weekday: 'short' }) };
    });

    const revenueCounts: any[] = await this.prisma.$queryRaw`
      SELECT EXTRACT(DAY FROM completed_at) as day, EXTRACT(MONTH FROM completed_at) as month, EXTRACT(YEAR FROM completed_at) as year, SUM(agreedprice)::int as sales
      FROM exchanges
      WHERE status = 'completed' AND exchangetype = 'sale' AND completed_at >= NOW() - INTERVAL '6 days'
      GROUP BY EXTRACT(YEAR FROM completed_at), EXTRACT(MONTH FROM completed_at), EXTRACT(DAY FROM completed_at)
    `;

    const salesData = days.map(d => {
      const r = revenueCounts.find(rc => Number(rc.day) === d.day && Number(rc.month) === d.month && Number(rc.year) === d.year);
      return {
        name: d.name,
        sales: r ? r.sales : 0
      };
    });

    // 3. Category Ratios
    const categories = await this.prisma.category.findMany({
      select: {
        categoryName: true,
        _count: {
          select: { product: true }
        }
      }
    });
    
    const categoryData = categories
      .map(c => ({
        name: c.categoryName,
        value: c._count.product
      }))
      .filter(c => c.value > 0);

    return {
      userActivityData,
      salesData,
      categoryData
    };
  }
}
