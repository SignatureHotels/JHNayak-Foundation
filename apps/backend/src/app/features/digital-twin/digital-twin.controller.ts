import { Controller, Get, Post, Patch, Delete, Query, Body, Param } from '@nestjs/common';
import {
  TwinCompanyRelationshipGroup,
  TwinCompanySuggestedQuestion,
  TwinGraphEdge,
  TwinGraphNode,
  TwinLatestRun,
  TwinTruthSearchResult,
} from '@ef-workspace/shared-utility';
import { DigitalTwinService } from './digital-twin.service';

@Controller('digital-twin')
export class DigitalTwinController {
  constructor(private readonly digitalTwinService: DigitalTwinService) {}

  @Get('latest-run')
  async getLatestRun(
    @Query('ticker') ticker = ''
  ): Promise<TwinLatestRun | null> {
    return this.digitalTwinService.getLatestRun(ticker);
  }

  @Get('graph-nodes')
  async getGraphNodes(
    @Query('ticker') ticker = '',
    @Query('nodeType') nodeType?: string,
    @Query('limit') limit = '500'
  ): Promise<TwinGraphNode[]> {
    return this.digitalTwinService.getGraphNodes(
      ticker,
      nodeType,
      Number(limit)
    );
  }

  @Get('relationship-groups')
  async getRelationshipGroups(
    @Query('ticker') ticker = '',
    @Query('availableOnly') availableOnly = 'true'
  ): Promise<TwinCompanyRelationshipGroup[]> {
    return this.digitalTwinService.getRelationshipGroups(ticker, {
      availableOnly: availableOnly !== 'false',
    });
  }

  @Get('suggested-questions')
  async getSuggestedQuestions(
    @Query('ticker') ticker = '',
    @Query('language') language = 'en',
    @Query('limit') limit = '100'
  ): Promise<TwinCompanySuggestedQuestion[]> {
    return this.digitalTwinService.getSuggestedQuestions(ticker, {
      language,
      limit: Number(limit),
    });
  }

  @Get('graph-edges')
  async getGraphEdges(
    @Query('ticker') ticker = '',
    @Query('edgeType') edgeType?: string,
    @Query('relationshipStage') relationshipStage?: string,
    @Query('currentOnly') currentOnly = 'true',
    @Query('limit') limit = '1000'
  ): Promise<TwinGraphEdge[]> {
    return this.digitalTwinService.getGraphEdges(ticker, {
      edgeType,
      relationshipStage,
      currentOnly: currentOnly !== 'false',
      limit: Number(limit),
    });
  }

  @Get('evidence-search')
  async searchEvidence(
    @Query('ticker') ticker = '',
    @Query('query') query = '',
    @Query('language') language = 'en',
    @Query('asOfDate') asOfDate?: string,
    @Query('limit') limit = '20'
  ): Promise<TwinTruthSearchResult[]> {
    return this.digitalTwinService.searchCompanyTruth(ticker, query, {
      language,
      asOfDate,
      limit: Number(limit),
    });
  }

  @Post('ask')
  async askCoPilot(
    @Body() body: { ticker: string; question: string; session_id?: string | null; new_session?: boolean }
  ) {
    return this.digitalTwinService.askCoPilot(body);
  }

  @Get('sessions')
  async getChatSessions(
    @Query('limit') limit = '50',
    @Query('offset') offset = '0'
  ) {
    return this.digitalTwinService.getChatSessions(Number(limit), Number(offset));
  }

  @Post('sessions')
  async createChatSession(
    @Body() body: { default_ticker: string; title?: string }
  ) {
    return this.digitalTwinService.createChatSession(body);
  }

  @Get('sessions/:id')
  async getChatSession(@Param('id') id: string) {
    return this.digitalTwinService.getChatSession(id);
  }

  @Patch('sessions/:id')
  async updateChatSession(
    @Param('id') id: string,
    @Body() body: { title?: string; status?: string }
  ) {
    return this.digitalTwinService.updateChatSession(id, body);
  }

  @Delete('sessions/:id')
  async deleteChatSession(@Param('id') id: string) {
    return this.digitalTwinService.deleteChatSession(id);
  }

  @Get('capabilities')
  async getCapabilities() {
    return this.digitalTwinService.getCapabilities();
  }

  @Get('health')
  async getHealth() {
    return this.digitalTwinService.getHealth();
  }
}
