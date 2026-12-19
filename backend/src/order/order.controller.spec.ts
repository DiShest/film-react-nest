import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { OrderDto, OrderResponseDto } from './dto/order.dto';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

describe('OrderController', () => {
  let moduleRef: TestingModule;
  let controller: OrderController;

  const service: jest.Mocked<Pick<OrderService, 'create'>> = {
    create: jest.fn(),
  };

  const order: OrderDto = {
    email: 'hello@example.com',
    phone: '+7 999 123-45-67',
    tickets: [{ film: 'film-1', session: 'session-1', row: 1, seat: 3 }],
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    moduleRef = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [{ provide: OrderService, useValue: service }],
    }).compile();

    controller = moduleRef.get(OrderController);
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  describe('create', () => {
    it('передаёт данные заказа сервису и возвращает оформленные билеты', async () => {
      const response: OrderResponseDto = {
        total: 1,
        items: [
          {
            id: 'ticket-1',
            film: 'film-1',
            session: 'session-1',
            daytime: '2024-06-28T10:00:53+03:00',
            row: 1,
            seat: 3,
            price: 350,
          },
        ],
      };
      service.create.mockResolvedValue(response);

      await expect(controller.create(order)).resolves.toEqual(response);
      expect(service.create).toHaveBeenCalledTimes(1);
      expect(service.create).toHaveBeenCalledWith(order);
    });

    it('передаёт ошибку сервиса для некорректного заказа', async () => {
      const invalidOrder = { ...order, tickets: [] };
      const error = new BadRequestException({
        error: 'Некорректные данные заказа',
      });
      service.create.mockRejectedValue(error);

      await expect(controller.create(invalidOrder)).rejects.toBe(error);
      expect(service.create).toHaveBeenCalledWith(invalidOrder);
    });

    it('передаёт ошибку сервиса при бронировании занятого места', async () => {
      const error = new BadRequestException({ error: 'Место уже занято' });
      service.create.mockRejectedValue(error);

      await expect(controller.create(order)).rejects.toBe(error);
    });
  });
});
