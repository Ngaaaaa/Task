import dataSource from '../src/database/data-source';
import { Role } from '../src/entities/role.entity';
import { User } from '../src/entities/user.entity';

async function upgradeUserToAdmin() {
  try {
    await dataSource.initialize();
    console.log('🔗 Database connected');

    const userRepository = dataSource.getRepository(User);
    const roleRepository = dataSource.getRepository(Role);
    
    // Find admin role
    const adminRole = await roleRepository.findOne({
      where: { name: 'admin' }
    });

    if (!adminRole) {
      console.log('❌ Role "admin" not found');
      await dataSource.destroy();
      return;
    }

    // Find user by email - thay email của bạn vào đây
    const user = await userRepository.findOne({
      where: { email: 'vuthinga092003@gmail.com' },
      relations: ['roles']
    });

    if (!user) {
      console.log('❌ User not found');
      await dataSource.destroy();
      return;
    }

    console.log('📋 Current user:', user.email);
    console.log('📋 Current roles:', user.roles?.map(r => r.name));

    // Add admin role to user
    user.roles = [adminRole];
    await userRepository.save(user);

    console.log('✅ User upgraded to admin!');
    console.log('📋 New roles:', [adminRole.name]);

    await dataSource.destroy();
    console.log('🔌 Database disconnected');
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

upgradeUserToAdmin();
