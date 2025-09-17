#include <iostream>

class Demo {
public:
    int publicVar;
    Demo() : publicVar(1), privateVar(2), protectedVar(3) {}

    void showVars() {
        std::cout << "publicVar: " << publicVar << std::endl;
        std::cout << "privateVar: " << privateVar << std::endl;
        std::cout << "protectedVar: " << protectedVar << std::endl;
    }

private:
    int privateVar;

protected:
    int protectedVar;
};

class Derived : public Demo {
public:
    void showProtected() {
        // Can access protectedVar, but not privateVar
        std::cout << "protectedVar from Derived: " << protectedVar << std::endl;
    }
};

int main() {
    Demo obj;
    obj.publicVar = 10; // Allowed
    obj.showVars();

    // obj.privateVar = 20; // Error: privateVar is private
    // obj.protectedVar = 30; // Error: protectedVar is protected

    Derived d;
    d.showProtected();

    return 0;
}