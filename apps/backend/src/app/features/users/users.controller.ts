import {
    Controller,
    Get,
    Post,
    Delete,
    Param,
    Body,
    Headers,
    UnauthorizedException,
    ForbiddenException,
    Put,
    Patch,
} from '@nestjs/common';
import { UsersService } from './users.service';
import type { AssignMarketRequest } from '@ef-workspace/shared-utility';
import { JwtService } from '@nestjs/jwt';
import { AdminAddUserDto } from './dto/admin-add-user.dto';
import { AdminPatchUserDto } from './dto/admin-patch-user.dto';

@Controller('users')
export class UsersController {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService
    ) { }

    private verifyAdminToken(authHeader: string): { email: string, sub: number } {
        const decoded = this.verifyToken(authHeader);
        if (decoded.role !== 'admin') {
            throw new ForbiddenException('Admin access required');
        }
        return decoded;
    }

    private verifyToken(authHeader: string): { email: string, sub: number, role: string } {
        if (!authHeader) {
            throw new UnauthorizedException('No token provided');
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            throw new UnauthorizedException('Invalid token format');
        }

        try {
            return this.jwtService.verify(token);
        } catch (e) {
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
        this.verifyToken(authHeader);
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
        const decoded = this.verifyToken(authHeader);
        const targetUserId = parseInt(userId, 10);

        // Allow if user is admin OR if they are requesting their own markets
        if (decoded.role !== 'admin' && decoded.sub !== targetUserId) {
            throw new ForbiddenException('You can only view your own market assignments');
        }

        return this.usersService.getUserMarkets(targetUserId);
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
    async adminAddUser(
        @Headers('authorization') authHeader: string,
        @Body() body: AdminAddUserDto
    ) {
        this.verifyAdminToken(authHeader);
        return this.usersService.adminAddUser(body);
    }

    @Patch(':userId')
    async adminPatchUser(
        @Headers('authorization') authHeader: string,
        @Param('userId') userId: string,
        @Body() body: AdminPatchUserDto
    ) {
        const admin = this.verifyAdminToken(authHeader);
        return this.usersService.adminPatchUser(
            parseInt(userId, 10),
            body,
            admin.sub
        );
    }

    @Delete(':userId')
    async adminDeleteUser(@Headers('authorization') authHeader: string, @Param('userId') userId: string) {
        const admin = this.verifyAdminToken(authHeader);
        return this.usersService.adminDeleteUser(parseInt(userId, 10), admin.sub);
    }
}
