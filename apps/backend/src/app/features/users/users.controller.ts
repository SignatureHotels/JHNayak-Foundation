import { Controller, Get, Post, Delete, Param, Body, Headers, UnauthorizedException, ForbiddenException, Put } from '@nestjs/common';
import { UsersService } from './users.service';
import type { AssignMarketRequest } from '@ef-workspace/shared-utility';
import { JwtService } from '@nestjs/jwt';

@Controller('users')
export class UsersController {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService
    ) { }

    private verifyAdminToken(authHeader: string): { email: string, sub: number } {
        if (!authHeader) {
            throw new UnauthorizedException('No token provided');
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            throw new UnauthorizedException('Invalid token format');
        }

        try {
            const decoded = this.jwtService.verify(token, { secret: process.env.JWT_SECRET || 'secretKey' });

            // Check if user is an admin
            if (decoded.role !== 'admin') {
                throw new ForbiddenException('Admin access required');
            }

            return decoded;
        } catch (e) {
            if (e instanceof ForbiddenException) throw e;
            throw new UnauthorizedException('Invalid token');
        }
    }

    @Get()
    async getAllUsers(@Headers('authorization') authHeader: string) {
        this.verifyAdminToken(authHeader);
        return this.usersService.getAllUsers();
    }

    @Get('available-markets')
    async getAvailableMarkets(@Headers('authorization') authHeader: string) {
        this.verifyAdminToken(authHeader);
        return this.usersService.getAvailableMarkets();
    }

    @Put(':userId/markets')
    async updateUserMarkets(
        @Headers('authorization') authHeader: string,
        @Param('userId') userId: string,
        @Body() body: { marketNames: string[] }
    ) {
        this.verifyAdminToken(authHeader);
        return this.usersService.updateUserMarkets(parseInt(userId, 10), body.marketNames);
    }

    @Get(':userId/markets')
    async getUserMarkets(@Headers('authorization') authHeader: string, @Param('userId') userId: string) {
        this.verifyAdminToken(authHeader);
        return this.usersService.getUserMarkets(parseInt(userId, 10));
    }

    @Post(':userId/markets')
    async assignMarket(@Headers('authorization') authHeader: string, @Param('userId') userId: string, @Body() body: AssignMarketRequest) {
        this.verifyAdminToken(authHeader);
        return this.usersService.assignMarket(parseInt(userId, 10), body.marketName);
    }

    @Delete(':userId/markets/:marketName')
    async revokeMarket(@Headers('authorization') authHeader: string, @Param('userId') userId: string, @Param('marketName') marketName: string) {
        this.verifyAdminToken(authHeader);
        return this.usersService.revokeMarket(parseInt(userId, 10), marketName);
    }

    @Post('admin-add')
    async adminAddUser(@Headers('authorization') authHeader: string, @Body() body: any) {
        this.verifyAdminToken(authHeader);
        return this.usersService.adminAddUser(body);
    }

    @Put(':userId')
    async adminUpdateUser(
        @Headers('authorization') authHeader: string,
        @Param('userId') userId: string,
        @Body() body: any
    ) {
        this.verifyAdminToken(authHeader);
        return this.usersService.adminUpdateUser(parseInt(userId, 10), body);
    }

    @Delete(':userId')
    async adminDeleteUser(@Headers('authorization') authHeader: string, @Param('userId') userId: string) {
        const admin = this.verifyAdminToken(authHeader);
        return this.usersService.adminDeleteUser(parseInt(userId, 10), admin.sub);
    }
}
